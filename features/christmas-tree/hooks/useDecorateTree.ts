"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { tbToast } from "@/utils/tbToast";
import { getPublicTree, PublicTreeError, saveOrnament } from "../api/christmasTree.api";
import { getDeviceId } from "../device";
import { applyChange, ornamentImage } from "../ornaments";
import { ImageError, prepareImage } from "../prepareImage";
import type { Ornament, Placement } from "../types";

type Status = "loading" | "ready" | "not-found" | "error";

interface Draft extends Placement {
    presetKey: string | null;
    /** A picture chosen in this visit and not saved yet. */
    upload: Blob | null;
    imageUrl: string;
}

const START: Placement = { x: 0.5, y: 0.55, scale: 1 };
const clamp = (value: number) => Math.min(1, Math.max(0, value));

const ERROR_TEXT: Record<number, string> = {
    403: "ตอนนี้ต้นไม้ปิดรับการตกแต่ง หรือมีของเต็มแล้ว",
    404: "ไม่พบต้นไม้นี้แล้ว",
    413: "รูปมีขนาดใหญ่เกินไป",
    429: "มีคนอัปโหลดรูปเยอะมาก รอสักครู่แล้วลองใหม่",
};
const MODERATION_TEXT: Record<string, string> = {
    "This image is not allowed": "รูปนี้มีเนื้อหาไม่เหมาะสม ลองใช้รูปอื่น",
    "Could not verify this image, please try again": "ตรวจรูปนี้ไม่สำเร็จ ลองอีกครั้ง",
};

function describeError(error: unknown): string {
    if (error instanceof ImageError) return error.message;
    if (error instanceof PublicTreeError) return MODERATION_TEXT[error.message] ?? ERROR_TEXT[error.status] ?? "ลองใหม่อีกครั้ง";
    return "เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่";
}

function draftFrom(ornament: Ornament): Draft | null {
    const imageUrl = ornamentImage(ornament);
    if (!imageUrl) return null;
    const { x, y, scale, preset_key } = ornament;
    return { x, y, scale, presetKey: preset_key, upload: null, imageUrl };
}

export function useDecorateTree(publicKey: string) {
    const [status, setStatus] = useState<Status>("loading");
    const [accepting, setAccepting] = useState(true);
    const [ornaments, setOrnaments] = useState<Ornament[]>([]);
    const [mine, setMine] = useState<Ornament | null>(null);
    const [draft, setDraft] = useState<Draft | null>(null);
    const [isDirty, setIsDirty] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isPreparing, setIsPreparing] = useState(false);
    const objectUrl = useRef<string | null>(null);

    const load = useCallback(async () => {
        setStatus("loading");
        try {
            const tree = await getPublicTree(publicKey, getDeviceId());
            setAccepting(tree.accepting);
            setOrnaments(tree.ornaments);
            setMine(tree.mine);
            setDraft(tree.mine && draftFrom(tree.mine));
            setIsDirty(false);
            setStatus("ready");
        } catch (error) {
            setStatus(error instanceof PublicTreeError && error.status === 404 ? "not-found" : "error");
        }
    }, [publicKey]);

    useEffect(() => {
        void load();
    }, [load]);

    const releaseObjectUrl = () => {
        if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
        objectUrl.current = null;
    };
    useEffect(() => releaseObjectUrl, []);

    const change = (patch: Partial<Draft> & Pick<Draft, "imageUrl"> | Partial<Placement>) => {
        setDraft((current) => {
            const base = current ?? { ...START, presetKey: null, upload: null, imageUrl: "" };
            return { ...base, ...patch };
        });
        setIsDirty(true);
    };

    const choosePreset = (key: string, image: string) => {
        releaseObjectUrl();
        change({ presetKey: key, upload: null, imageUrl: image });
    };

    const chooseFile = async (file: File) => {
        setIsPreparing(true);
        try {
            const upload = await prepareImage(file);
            releaseObjectUrl();
            objectUrl.current = URL.createObjectURL(upload);
            change({ presetKey: null, upload, imageUrl: objectUrl.current });
        } catch (error) {
            tbToast.error({ title: "ใช้รูปนี้ไม่ได้", description: describeError(error) });
        } finally {
            setIsPreparing(false);
        }
    };

    const moveTo = (x: number, y: number) => change({ x: clamp(x), y: clamp(y) });
    const setScale = (scale: number) => change({ scale });

    const save = async () => {
        if (!draft) return;
        setIsSaving(true);
        try {
            const saved = await saveOrnament(publicKey, getDeviceId(), draft, {
                presetKey: draft.presetKey ?? undefined,
                image: draft.upload ?? undefined,
            });
            tbToast.success({ title: mine ? "แก้ไขแล้ว" : "แขวนบนต้นไม้แล้ว", description: "กลับมาแก้ไขได้ทุกเมื่อจากเครื่องนี้" });
            setMine(saved);
            setOrnaments((current) => applyChange(current, { type: "upsert", ornament: saved }));
            setDraft((current) => current && { ...current, upload: null });
            setIsDirty(false);
        } catch (error) {
            tbToast.error({ title: "บันทึกไม่สำเร็จ", description: describeError(error) });
            // The streamer closed the tree or removed this device's ornament while the page was open
            if (error instanceof PublicTreeError && [403, 404].includes(error.status)) void load();
        } finally {
            setIsSaving(false);
        }
    };

    return {
        status, accepting, mine, draft, isDirty, isSaving, isPreparing,
        /** Everyone else's ornaments. This device's own one is the draft. */
        others: ornaments.filter(({ id }) => id !== mine?.id),
        reload: load, choosePreset, chooseFile, moveTo, setScale, save,
    };
}
