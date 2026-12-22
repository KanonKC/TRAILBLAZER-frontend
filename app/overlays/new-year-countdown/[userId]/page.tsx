"use client"

import { useParams, useSearchParams } from "next/navigation";
import { CountdownDisplay } from "@/features/new-year-countdown/components/CountdownDisplay";
import { FitToFrame } from "@/features/new-year-countdown/components/FitToFrame";
import { useCountdownOverlay } from "@/features/new-year-countdown/hooks/useCountdownOverlay";

export default function NewYearCountdownOverlayPage() {
    const { userId } = useParams<{ userId: string }>();
    const key = useSearchParams().get("key") ?? undefined;
    const { config, secondsLeft } = useCountdownOverlay(userId, key);

    return (
        <div className="h-screen w-screen overflow-hidden bg-transparent p-8">
            {config && secondsLeft !== null && (
                <FitToFrame>
                    <CountdownDisplay style={config.style} secondsLeft={secondsLeft} finishedMessage={config.finished_message} />
                </FitToFrame>
            )}
        </div>
    );
}
