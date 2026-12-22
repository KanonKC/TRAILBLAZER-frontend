import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { CANVAS_RATIO, ORNAMENT_SIZE_PERCENT, TREE_IMAGE } from "../constants";
import { ornamentImage } from "../ornaments";
import type { Ornament, Placement } from "../types";

/** Where an ornament sits. Everything is a percentage, so all three pages show the same tree at any size. */
export const placementStyle = ({ x, y, scale }: Placement) => ({
    left: `${x * 100}%`,
    top: `${y * 100}%`,
    width: `${ORNAMENT_SIZE_PERCENT * scale}%`,
});

interface TreeCanvasProps extends ComponentProps<"div"> {
    ornaments: Ornament[];
    /** Pops new ornaments in and glides moved ones to their new spot. */
    animated?: boolean;
    highlightedId?: string | null;
    children?: ReactNode;
}

export function TreeCanvas({ ornaments, animated, highlightedId, children, className, style, ...props }: TreeCanvasProps) {
    return (
        <div className={cn("relative select-none", className)} style={{ aspectRatio: CANVAS_RATIO, ...style }} {...props}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={TREE_IMAGE} alt="ต้นคริสต์มาส" draggable={false} className="pointer-events-none absolute inset-0 size-full object-contain" />
            {ornaments.map((ornament) => {
                const image = ornamentImage(ornament);
                if (!image) return null;
                return (
                    <div
                        key={ornament.id}
                        data-ornament={ornament.id}
                        className={cn(
                            "pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2",
                            animated && "transition-[left,top,width] duration-700 ease-out motion-reduce:transition-none",
                            highlightedId === ornament.id && "rounded-lg outline-2 outline-offset-2 outline-info",
                        )}
                        style={placementStyle(ornament)}
                    >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={image}
                            alt=""
                            draggable={false}
                            className={cn(
                                "size-full object-contain drop-shadow-md",
                                animated && "animate-in fade-in zoom-in-0 duration-700 motion-reduce:animate-none",
                            )}
                        />
                    </div>
                );
            })}
            {children}
        </div>
    );
}
