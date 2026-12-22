"use client"

import { ReactNode, useLayoutEffect, useRef, useState } from "react";

/** Shrinks its content to the space available, and never enlarges it. */
export function FitToFrame({ children }: { children: ReactNode }) {
    const frameRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(1);

    useLayoutEffect(() => {
        const frame = frameRef.current;
        const content = contentRef.current;
        if (!frame || !content) return;
        // offsetWidth ignores the transform, so measuring does not feed back into the scale
        const fit = () => setScale(Math.min(
            1,
            frame.clientWidth / (content.offsetWidth || 1),
            frame.clientHeight / (content.offsetHeight || 1),
        ));
        fit();
        const observer = new ResizeObserver(fit);
        observer.observe(frame);
        observer.observe(content);
        return () => observer.disconnect();
    }, []);

    return (
        <div ref={frameRef} className="flex h-full w-full items-center justify-center">
            <div ref={contentRef} className="shrink-0" style={{ transform: `scale(${scale})` }}>{children}</div>
        </div>
    );
}
