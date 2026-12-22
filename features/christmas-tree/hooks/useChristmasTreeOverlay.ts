"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useOverlayEventSource } from "@/hooks/use-overlay-event-source";
import { getChristmasTreeEventUrl, getOverlayOrnaments } from "../api/christmasTree.api";
import { applyChange } from "../ornaments";
import type { Ornament, TreeChange } from "../types";

const RELOAD_DELAY_MS = 3000;

/** The tree as it is now, kept live. Every (re)connect reloads it, so changes made while offline are picked up. */
export function useChristmasTreeOverlay(userId: string, key?: string) {
    const [ornaments, setOrnaments] = useState<Ornament[]>([]);
    // Changes that arrive during a load. They are newer than what the load returns, so they are applied on top of it.
    const pending = useRef<TreeChange[] | null>(null);
    const loadId = useRef(0);
    const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const load = useCallback(() => {
        const run = async () => {
            const id = ++loadId.current;
            if (retryTimer.current) clearTimeout(retryTimer.current);
            pending.current = [];
            try {
                const loaded = await getOverlayOrnaments(userId, key);
                if (id !== loadId.current) return;
                setOrnaments(pending.current.reduce(applyChange, loaded));
                pending.current = null;
            } catch (error) {
                if (id !== loadId.current) return;
                console.error("Failed to load the tree", error);
                retryTimer.current = setTimeout(run, RELOAD_DELAY_MS);
            }
        };
        void run();
    }, [userId, key]);

    useEffect(() => () => {
        loadId.current++;
        if (retryTimer.current) clearTimeout(retryTimer.current);
    }, [load]);

    // OBS shows whatever is behind the page, so the page itself must not paint a background
    useEffect(() => {
        const targets = [document.body, document.documentElement];
        const previous = targets.map(({ style }) => style.background);
        targets.forEach(({ style }) => { style.background = "transparent"; });
        return () => targets.forEach(({ style }, index) => { style.background = previous[index]; });
    }, []);

    useOverlayEventSource(userId ? getChristmasTreeEventUrl(userId, key) : null, "tree-change", (event) => {
        const change = JSON.parse(event.data) as TreeChange;
        if (pending.current) pending.current.push(change);
        else setOrnaments((current) => applyChange(current, change));
    }, { onOpen: load });

    return { ornaments };
}
