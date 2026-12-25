import { useState } from "react";
import { useUser } from "@/components/user-context";
import { useWidgetLifecycleState } from "@/hooks/use-widget-lifecycle-state";
import { tbToast } from "@/utils/tbToast";
import { createNewYearCountdown, deleteNewYearCountdown, updateNewYearCountdown } from "../api/newYearCountdown.api";
import { CountdownStyle, NewYearCountdownConfig } from "../types";
import { useSecondsLeft } from "./useSecondsLeft";

export const WIDGET_SLUG = "new-year-countdown";

export function useNewYearCountdown(initialConfig: NewYearCountdownConfig | null) {
    const { user, isLoading: isUserLoading } = useUser();
    const {
        config, setConfig, isEnabled, setIsEnabled, isSaving, activeTab, setActiveTab, handleStatusChange, runSaving,
    } = useWidgetLifecycleState(initialConfig);

    const [style, setStyle] = useState<CountdownStyle | null>(initialConfig?.style ?? null);
    const [finishedMessage, setFinishedMessage] = useState(initialConfig?.finished_message ?? "");
    const [isPreviewingEnd, setIsPreviewingEnd] = useState(false);
    const secondsLeft = useSecondsLeft(config?.target_at ?? null);

    const overlayUrl = typeof window !== "undefined" && user && config?.widget.overlay_key
        ? `${window.location.origin}/overlays/${WIDGET_SLUG}/${user.id}?key=${config.widget.overlay_key}`
        : "";

    /** Changes one part of the style, for example `updateStyle("glow", { size: 20 })`. */
    const updateStyle = <Key extends "stroke" | "glow" | "shadow" | "background">(
        key: Key,
        changes: Partial<CountdownStyle[Key]>,
    ) => setStyle((previous) => previous && { ...previous, [key]: { ...previous[key], ...changes } });

    const updateText = (changes: Partial<Pick<CountdownStyle, "font_family" | "font_size" | "fill">>) =>
        setStyle((previous) => previous && { ...previous, ...changes });

    const handleEnable = () => runSaving(async () => {
        const created = await createNewYearCountdown();
        setConfig(created);
        setIsEnabled(created.widget.enabled);
        setStyle(created.style);
        setFinishedMessage(created.finished_message ?? "");
        setActiveTab("quick-start");
        tbToast.success({ title: "เปิดใช้งานสำเร็จ" });
    }, "เปิดใช้งานไม่สำเร็จ", "Failed to enable");

    const handleSave = () => runSaving(async () => {
        if (!style) return;
        setConfig(await updateNewYearCountdown({ style, finished_message: finishedMessage.trim() || null }));
        tbToast.success({ title: "บันทึกการตั้งค่าสำเร็จ" });
    }, "บันทึกการตั้งค่าไม่สำเร็จ", "Failed to save");

    const handleDelete = () => runSaving(async () => {
        await deleteNewYearCountdown();
        setConfig(null);
        setIsEnabled(false);
        setStyle(null);
        setFinishedMessage("");
        setIsPreviewingEnd(false);
        setActiveTab("overview");
        tbToast.success({ title: "ลบวิดเจ็ตสำเร็จ" });
    }, "ลบวิดเจ็ตไม่สำเร็จ", "Failed to delete");

    return {
        user, isUserLoading,
        config, setConfig,
        isEnabled, isSaving,
        activeTab, setActiveTab,
        style, updateStyle, updateText,
        finishedMessage, setFinishedMessage,
        isPreviewingEnd, setIsPreviewingEnd,
        secondsLeft, overlayUrl,
        handleEnable, handleSave, handleDelete, handleStatusChange,
    };
}
