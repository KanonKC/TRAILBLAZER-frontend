import { useEffect, useState } from "react";
import { secondsUntil } from "../countdown";

/**
 * Seconds left until the target, updated as each second turns over.
 * `clockOffset` is server time minus this computer's time, in milliseconds.
 * Null until mounted, because the server cannot know the viewer's current second.
 */
export function useSecondsLeft(targetAt: string | null, clockOffset = 0): number | null {
    const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

    useEffect(() => {
        if (!targetAt) return;
        const target = new Date(targetAt).getTime();
        let timer: ReturnType<typeof setTimeout>;
        const tick = () => {
            const now = Date.now() + clockOffset;
            const left = secondsUntil(targetAt, now);
            setSecondsLeft(left);
            if (left === 0) return;
            // Wait for the next whole second before the target, so ticks never drift
            const untilNextSecond = (target - now) % 1000 || 1000;
            timer = setTimeout(tick, untilNextSecond);
        };
        timer = setTimeout(tick, 0);
        return () => clearTimeout(timer);
    }, [targetAt, clockOffset]);

    return secondsLeft;
}
