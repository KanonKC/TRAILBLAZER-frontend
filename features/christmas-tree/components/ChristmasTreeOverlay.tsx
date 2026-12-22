"use client";

import { CANVAS_RATIO } from "../constants";
import { useChristmasTreeOverlay } from "../hooks/useChristmasTreeOverlay";
import { TreeCanvas } from "./TreeCanvas";

export function ChristmasTreeOverlay({ userId, overlayKey }: { userId: string; overlayKey?: string }) {
    const { ornaments } = useChristmasTreeOverlay(userId, overlayKey);
    return (
        <div className="flex h-screen w-screen items-end justify-center overflow-hidden bg-transparent">
            {/* As large as the browser source allows, whichever side is the limit */}
            <TreeCanvas ornaments={ornaments} animated style={{ width: `min(100vw, ${CANVAS_RATIO * 100}vh)` }} />
        </div>
    );
}
