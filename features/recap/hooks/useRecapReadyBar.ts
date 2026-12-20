"use client"

import { useCallback, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useUser } from "@/components/user-context";

const DISMISSED_STORAGE_KEY = "trailblazer:recap-2026-bar-dismissed";
const DISMISSED_CHANGE_EVENT = "trailblazer:recap-bar-dismissed-change";
const HIDDEN_ON_PATH_PREFIXES = ["/recap", "/overlays", "/login", "/consent"];

function subscribeToDismissed(onChange: () => void) {
    window.addEventListener("storage", onChange);
    window.addEventListener(DISMISSED_CHANGE_EVENT, onChange);
    return () => {
        window.removeEventListener("storage", onChange);
        window.removeEventListener(DISMISSED_CHANGE_EVENT, onChange);
    };
}

const readDismissed = () => window.localStorage.getItem(DISMISSED_STORAGE_KEY) === "true";
// On the server we can't read localStorage, so treat the bar as dismissed to avoid a flash.
const readDismissedOnServer = () => true;

/** Controls the "Recap is ready" bar under the Navbar: signed-in users only, until dismissed. */
export function useRecapReadyBar() {
    const { user, isLoading } = useUser();
    const pathname = usePathname();
    const isDismissed = useSyncExternalStore(subscribeToDismissed, readDismissed, readDismissedOnServer);

    const dismiss = useCallback(() => {
        window.localStorage.setItem(DISMISSED_STORAGE_KEY, "true");
        window.dispatchEvent(new Event(DISMISSED_CHANGE_EVENT));
    }, []);

    const isOnHiddenPath = HIDDEN_ON_PATH_PREFIXES.some((prefix) => pathname?.startsWith(prefix));
    const isVisible = !isLoading && Boolean(user) && !isOnHiddenPath && !isDismissed;

    return { isVisible, dismiss };
}
