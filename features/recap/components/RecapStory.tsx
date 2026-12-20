"use client"

import "../recap.css";
import { useCallback, useRef } from "react";
import { tbToast } from "@/utils/tbToast";
import { saveSlideImage } from "../utils/saveSlideImage";
import { cn } from "@/lib/utils";
import { RecapData } from "../types";
import { RECAP_FRAME_HEIGHT, RECAP_FRAME_WIDTH, useRecapFrameScale, useRecapStory } from "../hooks/useRecapStory";
import { RecapDownloadButton, RecapHeader, RecapProgress, RecapTapHintsContext } from "./RecapChrome";
import { useScreenshotHint } from "../hooks/useScreenshotHint";
import { OpeningSlide } from "./slides/OpeningSlide";
import { GreetingSlide } from "./slides/GreetingSlide";
import { GreetingRankSlide } from "./slides/GreetingRankSlide";
import { ClipSlide } from "./slides/ClipSlide";
import { ClipRankSlide } from "./slides/ClipRankSlide";
import { DropSlide } from "./slides/DropSlide";
import { ExportSlide } from "./slides/ExportSlide";
import { DbdSlide } from "./slides/DbdSlide";
import { ClosingSlide } from "./slides/ClosingSlide";
import { EmptySlide } from "./slides/EmptySlide";

export function RecapStory({ initialRecap }: { initialRecap: RecapData }) {
    const story = useRecapStory(initialRecap);
    const frameScale = useRecapFrameScale();
    const { recap, slides, currentIndex, currentSlide, phase } = story;

    const frameRef = useRef<HTMLElement>(null);
    const saveCurrentSlide = useCallback(async () => {
        if (!frameRef.current) return;
        try {
            await saveSlideImage(frameRef.current, `trailblazer-recap-${recap.year}-${currentSlide.id}.png`);
        } catch (error) {
            tbToast.error({ title: "บันทึกรูปไม่สำเร็จ ลองใหม่อีกครั้ง", error });
        }
    }, [recap.year, currentSlide.id]);

    const isDbd = currentSlide.id === "dbd";
    const showsChrome = currentSlide.id !== "empty";
    const isDownloadHighlighted = useScreenshotHint(showsChrome);
    const showsHeader = showsChrome && currentSlide.id !== "closing";

    const renderSlide = () => {
        switch (currentSlide.id) {
            case "opening":
                return (
                    <OpeningSlide
                        year={recap.year}
                        channelName={recap.channelName}
                        channelAvatarUrl={recap.channelAvatarUrl}
                        totalActivations={recap.totalActivations}
                        onStart={story.goNext}
                    />
                );
            case "greeting":
                return <GreetingSlide iconColor={recap.widgetColors["first-word"]} greetingCount={recap.greeting?.count ?? 0} onNext={story.goNext} onPrevious={story.goPrevious} />;
            case "greeting-rank":
                return (
                    <GreetingRankSlide
                        iconColor={recap.widgetColors["first-word"]}
                        topViewers={recap.greeting?.topViewers ?? []}
                        onNext={story.goNext}
                        onPrevious={story.goPrevious}
                    />
                );
            case "clip":
                return <ClipSlide iconColor={recap.widgetColors["clip-shoutout"]} shoutoutCount={recap.clipShoutout?.count ?? 0} onNext={story.goNext} onPrevious={story.goPrevious} />;
            case "clip-rank":
                return (
                    <ClipRankSlide
                        iconColor={recap.widgetColors["clip-shoutout"]}
                        topRaiders={recap.clipShoutout?.topRaiders ?? []}
                        channelAvatarUrl={recap.channelAvatarUrl}
                        onNext={story.goNext}
                        onPrevious={story.goPrevious}
                    />
                );
            case "drop":
                return <DropSlide iconColor={recap.widgetColors["drop-image"]} dropCount={recap.dropImage?.count ?? 0} onNext={story.goNext} onPrevious={story.goPrevious} />;
            case "export":
                return <ExportSlide iconColor={recap.widgetColors["export-video"]} exportCount={recap.exportVideo?.count ?? 0} onNext={story.goNext} onPrevious={story.goPrevious} />;
            case "dbd":
                return (
                    <DbdSlide
                        killerCount={recap.deadByDaylight?.killerCount ?? null}
                        perkCount={recap.deadByDaylight?.perkCount ?? null}
                        onNext={story.goNext}
                        onPrevious={story.goPrevious}
                    />
                );
            case "closing":
                return (
                    <ClosingSlide
                        year={recap.year}
                        channelName={recap.channelName}
                        channelAvatarUrl={recap.channelAvatarUrl}
                        totalActivations={recap.totalActivations}
                        topWidget={recap.topWidget}
                        onShare={story.shareRecap}
                        onReplay={story.replay}
                    />
                );
            case "empty":
                return (
                    <EmptySlide
                        year={recap.year}
                        channelName={recap.channelName}
                        channelAvatarUrl={recap.channelAvatarUrl}
                        onGoHome={story.goHome}
                    />
                );
        }
    };

    return (
        <div className={cn("fixed inset-0 z-50 flex items-center justify-center overflow-hidden", isDbd ? "bg-black" : "bg-background")}>
            {/* Layout box at the scaled size; the artboard inside keeps its designed 390×844 coordinates. */}
            <div style={{ width: RECAP_FRAME_WIDTH * frameScale, height: RECAP_FRAME_HEIGHT * frameScale }}>
                <section
                    ref={frameRef}
                    aria-label={`TRAILBLAZER Recap ${recap.year}`}
                    aria-roledescription="story"
                    onClick={story.handleFrameTap}
                    className={cn(
                        "relative overflow-hidden font-sans select-none origin-top-left min-[431px]:rounded-[28px] min-[431px]:border min-[431px]:border-border",
                        isDbd ? "bg-black text-white" : "bg-background text-foreground"
                    )}
                    style={{ width: RECAP_FRAME_WIDTH, height: RECAP_FRAME_HEIGHT, transform: `scale(${frameScale})` }}
                >
                    <div
                        key={`${currentSlide.id}-${currentIndex}`}
                        data-phase={phase}
                        aria-live="polite"
                        className={cn("rc-slide absolute inset-0", `rc-slide-${currentSlide.id}`)}
                    >
                        <RecapTapHintsContext.Provider value={story.showTapHints}>
                            {renderSlide()}
                        </RecapTapHintsContext.Provider>
                    </div>

                    {showsChrome && <RecapProgress total={slides.length} currentIndex={currentIndex} tone={isDbd ? "dbd" : "default"} />}
                    {showsChrome && <RecapDownloadButton isHighlighted={isDownloadHighlighted} onSave={saveCurrentSlide} />}
                    {showsHeader && <RecapHeader onSkip={story.skipToEnd} tone={isDbd ? "dbd" : "default"} />}
                </section>
            </div>
        </div>
    );
}
