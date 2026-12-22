import { useState } from "react";
import { useOverlayEventSource } from "@/hooks/use-overlay-event-source";
import { getNewYearCountdownEventUrl } from "../api/newYearCountdown.api";
import { CountdownOverlayConfig } from "../types";
import { useSecondsLeft } from "./useSecondsLeft";

export function useCountdownOverlay(userId: string, key?: string) {
    const [config, setConfig] = useState<CountdownOverlayConfig | null>(null);
    const [clockOffset, setClockOffset] = useState(0);

    // A dropped connection keeps the last config on screen: the countdown only needs the clock to carry on
    useOverlayEventSource(userId ? getNewYearCountdownEventUrl(userId, key) : null, "config", (event) => {
        const next: CountdownOverlayConfig | null = JSON.parse(event.data);
        if (next) setClockOffset(new Date(next.server_time).getTime() - Date.now());
        setConfig(next);
    });

    const secondsLeft = useSecondsLeft(config?.target_at ?? null, clockOffset);
    return { config, secondsLeft };
}
