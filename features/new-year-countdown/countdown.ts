import { CSSProperties } from "react";
import { CountdownStyle, Paint } from "./types";

export const MAX_GRADIENT_SHADES = 3;

export interface TimeLeft {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
}

/** Whole seconds until the target, rounded up so zero shows exactly on the target and never before it. */
export function secondsUntil(targetAt: string, now: number): number {
    return Math.max(0, Math.ceil((new Date(targetAt).getTime() - now) / 1000));
}

export function splitSeconds(total: number): TimeLeft {
    return {
        days: Math.floor(total / 86_400),
        hours: Math.floor(total / 3_600) % 24,
        minutes: Math.floor(total / 60) % 60,
        seconds: total % 60,
    };
}

export function paintToCss(paint: Paint): string {
    return paint.type === "solid"
        ? `linear-gradient(${paint.color}, ${paint.color})`
        : `linear-gradient(${paint.angle}deg, ${paint.colors.join(", ")})`;
}

/**
 * Glow and shadow as one filter on the finished text. text-shadow would show through gradient text,
 * whose own colour is transparent.
 */
export function effectsToFilter({ glow, shadow }: Pick<CountdownStyle, "glow" | "shadow">): string | undefined {
    const filters: string[] = [];
    // Twice, because a single blurred pass is too faint to read as a glow
    if (glow.enabled) filters.push(...Array(2).fill(`drop-shadow(0 0 ${glow.size / 2}px ${glow.color})`));
    if (shadow.enabled) {
        filters.push(`drop-shadow(${shadow.offset_x}px ${shadow.offset_y}px ${shadow.blur / 2}px ${shadow.color})`);
    }
    return filters.length ? filters.join(" ") : undefined;
}

export function fillTextCss(paint: Paint): CSSProperties {
    return {
        backgroundImage: paintToCss(paint),
        backgroundClip: "text",
        WebkitBackgroundClip: "text",
        color: "transparent",
    };
}

/** Switches a paint between solid and gradient, keeping the colours already picked. */
export function withPaintType(paint: Paint, type: Paint["type"]): Paint {
    if (paint.type === type) return paint;
    return paint.type === "solid"
        ? { type: "gradient", colors: [paint.color, "#ffffff"], angle: 180 }
        : { type: "solid", color: paint.colors[0] };
}
