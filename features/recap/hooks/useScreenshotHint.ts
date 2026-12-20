"use client"

import { useCallback, useEffect, useRef, useState } from "react";

const HIGHLIGHT_DURATION_MS = 4000;
/** A page that hides and comes straight back looks like the OS grabbing a screenshot. */
const QUICK_RETURN_MS = 1500;
const MAC_SCREENSHOT_CODES = ["Digit3", "Digit4", "Digit5"];

/**
 * True for a few seconds after the viewer seems to take a screenshot, so the
 * closing card can point at its Download button.
 *
 * Browsers have no screenshot event. This is best effort: the screenshot keys on
 * desktop, plus a quick hide-and-return of the page, which only some phones
 * produce. A missed screenshot just means no hint; a false one is harmless.
 */
export function useScreenshotHint(isActive: boolean) {
    const [isHighlighted, setIsHighlighted] = useState(false);
    const clearTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const highlight = useCallback(() => {
        setIsHighlighted(true);
        if (clearTimeoutRef.current) clearTimeout(clearTimeoutRef.current);
        clearTimeoutRef.current = setTimeout(() => setIsHighlighted(false), HIGHLIGHT_DURATION_MS);
    }, []);

    useEffect(() => {
        if (!isActive) return;
        let hiddenAtMs: number | null = null;

        const handleKey = (event: KeyboardEvent) => {
            const isPrintScreen = event.code === "PrintScreen";
            const isMacShortcut = event.metaKey && event.shiftKey && MAC_SCREENSHOT_CODES.includes(event.code);
            if (isPrintScreen || isMacShortcut) highlight();
        };
        const handleVisibilityChange = () => {
            if (document.visibilityState === "hidden") {
                hiddenAtMs = Date.now();
                return;
            }
            if (hiddenAtMs !== null && Date.now() - hiddenAtMs < QUICK_RETURN_MS) highlight();
            hiddenAtMs = null;
        };

        window.addEventListener("keydown", handleKey);
        window.addEventListener("keyup", handleKey);
        document.addEventListener("visibilitychange", handleVisibilityChange);
        return () => {
            window.removeEventListener("keydown", handleKey);
            window.removeEventListener("keyup", handleKey);
            document.removeEventListener("visibilitychange", handleVisibilityChange);
        };
    }, [isActive, highlight]);

    useEffect(() => () => {
        if (clearTimeoutRef.current) clearTimeout(clearTimeoutRef.current);
    }, []);

    return isActive && isHighlighted;
}
