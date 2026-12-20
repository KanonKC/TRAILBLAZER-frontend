"use client"

import Link from "next/link";
import { ArrowRight, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRecapReadyBar } from "../hooks/useRecapReadyBar";

/** Sticky entry point to /recap, attached right below the Navbar. */
export function RecapReadyBar() {
    const { isVisible, dismiss } = useRecapReadyBar();
    if (!isVisible) return null;

    return (
        <div className="sticky top-0 z-40 border-b border-primary/30 bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
            <div className="container mx-auto flex items-center gap-3 px-4 py-2">
                <Sparkles className="size-5 shrink-0 text-primary" aria-hidden="true" />
                <p className="min-w-0 flex-1 text-sm sm:text-base">
                    <span className="font-semibold">Recap 2026 ของคุณพร้อมแล้ว</span>
                    <span className="hidden sm:inline text-muted-foreground"> · ดูว่าปีนี้ Widget ช่วยงานคุณไปกี่ครั้ง</span>
                </p>
                <Button asChild size="sm" className="shrink-0 font-semibold">
                    <Link href="/recap">
                        ดู Recap
                        <ArrowRight aria-hidden="true" />
                    </Link>
                </Button>
                <Button type="button" variant="ghost" size="icon-sm" onClick={dismiss} aria-label="ปิดแถบ Recap" className="shrink-0 text-muted-foreground">
                    <X aria-hidden="true" />
                </Button>
            </div>
        </div>
    );
}
