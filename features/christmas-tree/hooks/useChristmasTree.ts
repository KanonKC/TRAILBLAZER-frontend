"use client";

import { useState } from "react";
import { useUser } from "@/components/user-context";
import { useWidgetLifecycleState } from "@/hooks/use-widget-lifecycle-state";
import { tbToast } from "@/utils/tbToast";
import {
    createChristmasTree,
    deleteChristmasTree,
    getChristmasTree,
    refreshPublicKey,
    removeOrnament,
    updateChristmasTree,
} from "../api/christmasTree.api";
import { WIDGET_SLUG } from "../constants";
import type { ChristmasTreeConfig } from "../types";

export function useChristmasTree(initialConfig: ChristmasTreeConfig | null) {
    const { user, isLoading: isUserLoading } = useUser();
    const { config, setConfig, isEnabled, setIsEnabled, isSaving, activeTab, setActiveTab, handleStatusChange, runSaving } =
        useWidgetLifecycleState(initialConfig);
    const [selectedId, setSelectedId] = useState<string | null>(null);

    const origin = typeof window === "undefined" ? "" : window.location.origin;
    const overlayUrl = user && config ? `${origin}/overlays/${WIDGET_SLUG}/${user.id}?key=${config.widget.overlay_key ?? ""}` : "";
    const publicUrl = config ? `${origin}/tree/${config.public_key}` : "";

    const handleEnable = () => runSaving(async () => {
        const created = await createChristmasTree();
        setConfig(created);
        setIsEnabled(created.widget.enabled);
        setActiveTab("quick-start");
        tbToast.success({ title: "เปิดใช้งานสำเร็จ" });
    }, "เปิดใช้งานไม่สำเร็จ", "Failed to enable christmas tree");

    const handleDelete = () => runSaving(async () => {
        await deleteChristmasTree();
        setConfig(null);
        setIsEnabled(false);
        setActiveTab("overview");
        tbToast.success({ title: "ลบวิดเจ็ตสำเร็จ" });
    }, "ลบวิดเจ็ตไม่สำเร็จ", "Failed to delete christmas tree");

    const handleAcceptingChange = (accepting: boolean) => runSaving(async () => {
        setConfig(await updateChristmasTree({ accepting }));
        tbToast.success({ title: accepting ? "เปิดรับการตกแต่งแล้ว" : "ปิดรับการตกแต่งแล้ว" });
    }, "บันทึกไม่สำเร็จ", "Failed to update christmas tree");

    const handleRefreshPublicKey = () => runSaving(async () => {
        setConfig(await refreshPublicKey());
        tbToast.success({ title: "เปลี่ยนลิงก์สำเร็จ" });
    }, "เปลี่ยนลิงก์ไม่สำเร็จ", "Failed to refresh public link");

    const handleReload = () => runSaving(async () => {
        setConfig(await getChristmasTree());
    }, "โหลดต้นไม้ไม่สำเร็จ", "Failed to reload christmas tree");

    const handleRemoveOrnament = (id: string) => runSaving(async () => {
        await removeOrnament(id);
        setConfig((current) => current && { ...current, ornaments: current.ornaments.filter((ornament) => ornament.id !== id) });
        setSelectedId(null);
        tbToast.success({ title: "ลบของตกแต่งแล้ว" });
    }, "ลบของตกแต่งไม่สำเร็จ", "Failed to remove ornament");

    return {
        user, isUserLoading, config, setConfig, isEnabled, isSaving, activeTab, setActiveTab, handleStatusChange,
        overlayUrl, publicUrl, selectedId, setSelectedId,
        handleEnable, handleDelete, handleAcceptingChange, handleRefreshPublicKey, handleReload, handleRemoveOrnament,
    };
}
