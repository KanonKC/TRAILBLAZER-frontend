"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/components/user-context";
import { tbToast } from "@/utils/tbToast";
import { RecapData, RecapSlide, RecapSlideId, RecapSlidePhase } from "../types";

/** The story is designed on a fixed phone artboard and scaled to fit the viewport. */
export const RECAP_FRAME_WIDTH = 390;
export const RECAP_FRAME_HEIGHT = 844;

const REDUCED_MOTION_EXIT_MS = 200;
const DEFAULT_EXIT_MS = 450;
const EXIT_DURATION_BY_SLIDE: Partial<Record<RecapSlideId, number>> = {
    dbd: 600,
};

function buildSlides(recap: RecapData): RecapSlide[] {
    const slideIds: RecapSlideId[] = [];

    if (recap.totalActivations <= 0) {
        slideIds.push("empty");
    } else {
        slideIds.push("opening");
        if (recap.greeting) {
            slideIds.push("greeting");
            if (recap.greeting.topViewers.length > 0) slideIds.push("greeting-rank");
        }
        if (recap.clipShoutout) {
            slideIds.push("clip");
            if (recap.clipShoutout.topRaiders.length > 0) slideIds.push("clip-rank");
        }
        if (recap.dropImage) slideIds.push("drop");
        if (recap.exportVideo) slideIds.push("export");
        const deadByDaylight = recap.deadByDaylight;
        if (deadByDaylight && (deadByDaylight.killerCount !== null || deadByDaylight.perkCount !== null)) {
            slideIds.push("dbd");
        }
        if (recap.profile) slideIds.push("profile");
        slideIds.push("closing");
    }

    return slideIds.map((id) => ({
        id,
        exitDurationMs: EXIT_DURATION_BY_SLIDE[id] ?? DEFAULT_EXIT_MS,
    }));
}

function prefersReducedMotion(): boolean {
    return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Controller for the Recap story: which slide is showing, transitions,
 * the tap hints and the closing-card actions.
 */
export function useRecapStory(initialRecap: RecapData) {
    const router = useRouter();
    const { user } = useUser();

    // Prefer the signed-in channel's own name and avatar over the recap payload.
    const recap = useMemo<RecapData>(() => ({
        ...initialRecap,
        channelName: user?.displayName || initialRecap.channelName,
        channelAvatarUrl: user?.avatarUrl || initialRecap.channelAvatarUrl,
    }), [initialRecap, user]);

    const slides = useMemo(() => buildSlides(recap), [recap]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [phase, setPhase] = useState<RecapSlidePhase>("enter");
    const [hasNavigated, setHasNavigated] = useState(false);
    const transitionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const goToSlide = useCallback((targetIndex: number) => {
        if (targetIndex < 0 || targetIndex >= slides.length || targetIndex === currentIndex) return;
        if (transitionTimeoutRef.current) return; // a transition is already running

        const exitDurationMs = prefersReducedMotion()
            ? REDUCED_MOTION_EXIT_MS
            : slides[currentIndex].exitDurationMs;

        setHasNavigated(true);
        setPhase("exit");
        transitionTimeoutRef.current = setTimeout(() => {
            transitionTimeoutRef.current = null;
            setCurrentIndex(targetIndex);
            setPhase("enter");
        }, exitDurationMs);
    }, [currentIndex, slides]);

    const goNext = useCallback(() => goToSlide(currentIndex + 1), [currentIndex, goToSlide]);
    const goPrevious = useCallback(() => goToSlide(currentIndex - 1), [currentIndex, goToSlide]);
    const skipToEnd = useCallback(() => goToSlide(slides.length - 1), [goToSlide, slides.length]);
    const replay = useCallback(() => goToSlide(0), [goToSlide]);

    useEffect(() => () => {
        if (transitionTimeoutRef.current) clearTimeout(transitionTimeoutRef.current);
    }, []);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "ArrowRight") goNext();
            if (event.key === "ArrowLeft") goPrevious();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [goNext, goPrevious]);

    /** Tap on the left third goes back, anywhere else goes forward. */
    const handleFrameTap = useCallback((event: React.MouseEvent<HTMLElement>) => {
        const tappedInteractiveElement = (event.target as HTMLElement).closest("button, a, label, [role='switch']");
        if (tappedInteractiveElement) return;
        const frameBounds = event.currentTarget.getBoundingClientRect();
        const tapPositionX = event.clientX - frameBounds.left;
        if (tapPositionX < frameBounds.width / 3) goPrevious();
        else goNext();
    }, [goNext, goPrevious]);

    const shareRecap = useCallback(async () => {
        const shareUrl = `${window.location.origin}/recap`;
        const shareTitle = `TRAILBLAZER Recap ${recap.year}`;
        try {
            if (navigator.share) {
                await navigator.share({ title: shareTitle, url: shareUrl });
                return;
            }
            await navigator.clipboard.writeText(shareUrl);
            tbToast.success({ title: "คัดลอกลิงก์แล้ว" });
        } catch (error) {
            if (error instanceof DOMException && error.name === "AbortError") return;
            tbToast.error({ title: "แชร์ไม่สำเร็จ ลองใหม่อีกครั้ง", error });
        }
    }, [recap.year]);

    const goHome = useCallback(() => router.push("/dashboard/widgets"), [router]);

    return {
        recap,
        slides,
        currentIndex,
        currentSlide: slides[currentIndex],
        phase,
        showTapHints: !hasNavigated,
        goNext,
        goPrevious,
        skipToEnd,
        replay,
        handleFrameTap,
        shareRecap,
        goHome,
    };
}

/** Scale factor that fits the fixed artboard inside the viewport (never above 1). */
export function useRecapFrameScale() {
    const [frameScale, setFrameScale] = useState(1);

    useEffect(() => {
        const updateScale = () => {
            const widthScale = window.innerWidth / RECAP_FRAME_WIDTH;
            const heightScale = window.innerHeight / RECAP_FRAME_HEIGHT;
            setFrameScale(Math.min(widthScale, heightScale, 1));
        };
        updateScale();
        window.addEventListener("resize", updateScale);
        return () => window.removeEventListener("resize", updateScale);
    }, []);

    return frameScale;
}
