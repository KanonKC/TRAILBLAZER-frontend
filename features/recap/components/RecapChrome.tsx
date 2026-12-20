import { createContext, CSSProperties, ReactNode, useContext } from "react";
import { Download, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BrandLogo } from "@/components/brand-logo";

/** Pick a font size for a big number from its formatted length. */
export function pickNumberSize(formattedNumber: string, sizesByMaxLength: Array<[number, number]>, fallbackSize: number) {
    const matchingSize = sizesByMaxLength.find(([maxLength]) => formattedNumber.length <= maxLength);
    return matchingSize ? matchingSize[1] : fallbackSize;
}

export function formatCount(count: number) {
    return count.toLocaleString("en-US");
}

export const AVATAR_TONES = ["#4c1d95", "#134e4a", "#1e3a8a", "#831843", "#713f12"];

export function RecapProgress({ total, currentIndex, tone = "default" }: { total: number; currentIndex: number; tone?: "default" | "dbd" }) {
    const filledColor = tone === "dbd" ? "#ffffff" : "var(--foreground)";
    const emptyColor = tone === "dbd" ? "rgba(255,255,255,.2)" : "rgba(248,250,252,.18)";
    return (
        <div
            className="absolute top-[14px] left-4 right-4 flex gap-1"
            role="progressbar"
            aria-label="ความคืบหน้า Recap"
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuenow={currentIndex + 1}
        >
            {Array.from({ length: total }, (_, segmentIndex) => (
                <div
                    key={segmentIndex}
                    className="flex-1 h-[3px] rounded-[2px]"
                    style={{ background: segmentIndex <= currentIndex ? filledColor : emptyColor }}
                />
            ))}
        </div>
    );
}

export function RecapHeader({ onSkip, tone = "default" }: { onSkip?: () => void; tone?: "default" | "dbd" }) {
    return (
        <div className="absolute top-[30px] left-5 right-3 h-11 flex items-center justify-between">
            <span className="text-[15px]"><BrandLogo /></span>
            {onSkip && (
                <button
                    type="button"
                    onClick={onSkip}
                    className={cn(
                        "min-h-11 px-3 text-sm font-medium cursor-pointer bg-transparent border-0",
                        tone === "dbd" ? "text-white" : "text-muted-foreground hover:text-foreground"
                    )}
                >
                    ข้าม
                </button>
            )}
        </div>
    );
}

export function RecapEyebrow({ icon, children }: { icon: ReactNode; children: ReactNode }) {
    return (
        <div className="flex items-center gap-2 font-mono font-semibold text-sm tracking-[.16em]">
            {icon}
            {children}
        </div>
    );
}

/** The tap hints only teach the gesture, so they go away once the viewer has moved between slides. */
export const RecapTapHintsContext = createContext(true);

/** "แตะซ้ายเพื่อย้อน / แตะขวาเพื่อไปต่อ" hints, as real buttons for keyboard users. */
export function RecapTapHints({ onPrevious, onNext, tone = "default", className }: {
    onPrevious: () => void;
    onNext: () => void;
    tone?: "default" | "dbd";
    className?: string;
}) {
    const isShowing = useContext(RecapTapHintsContext);
    if (!isShowing) return null;
    return (
        <div className={cn("flex justify-between text-sm", className)}>
            <button type="button" onClick={onPrevious} className={cn("py-3 cursor-pointer", tone === "dbd" ? "text-[#a3a3a3]" : "text-muted-foreground")}>
                แตะซ้ายเพื่อย้อน
            </button>
            <button type="button" onClick={onNext} className={cn("py-3 cursor-pointer", tone === "dbd" ? "text-white" : "text-muted-foreground")}>
                แตะขวาเพื่อไปต่อ
            </button>
        </div>
    );
}

/** Round avatar: a picture when we have one, else the first letter on a tone. */
export function RecapAvatar({ name, avatarUrl, toneColor, initialClassName, style, className }: {
    name: string;
    avatarUrl?: string;
    toneColor: string;
    initialClassName?: string;
    style?: CSSProperties;
    className?: string;
}) {
    return (
        <div
            role="img"
            aria-label={`รูปโปรไฟล์ ${name}`}
            className={cn("size-full rounded-full overflow-hidden flex items-center justify-center font-kanit font-bold text-foreground box-border", className)}
            style={{ background: toneColor, ...style }}
        >
            {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatarUrl} alt="" className="size-full object-cover" />
            ) : (
                <span className={initialClassName}>{name.charAt(0).toUpperCase()}</span>
            )}
        </div>
    );
}

/** The channel's own avatar inside the brand-gradient ring. */
export function ChannelAvatarRing({ avatarUrl, sizePx, ringPx = 3, iconSizePx }: {
    avatarUrl?: string;
    sizePx: number;
    ringPx?: number;
    iconSizePx: number;
}) {
    return (
        <div
            className="flex-none rounded-full box-border trailblazer-gradient"
            style={{ width: sizePx, height: sizePx, padding: ringPx }}
        >
            <div
                role="img"
                aria-label="รูปโปรไฟล์ช่อง"
                className="size-full rounded-full bg-muted border-2 border-background box-border overflow-hidden flex items-center justify-center"
            >
                {avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={avatarUrl} alt="" className="size-full object-cover" />
                ) : (
                    <UserRound style={{ width: iconSizePx, height: iconSizePx }} className="text-foreground" aria-hidden="true" />
                )}
            </div>
        </div>
    );
}

/** Saves the card. Sits in the same bottom-right corner on every slide; after a screenshot it shakes and glows with a short hint. */
export function RecapDownloadButton({ isHighlighted, onSave }: { isHighlighted: boolean; onSave: () => void }) {
    return (
        <div className="absolute bottom-10 right-7 z-10">
            <div role="status" className="absolute bottom-full right-0 mb-3 pointer-events-none">
                {isHighlighted && (
                    <div className="relative whitespace-nowrap rounded-lg bg-foreground px-3 py-2 text-sm font-medium text-background">
                        กดดาวน์โหลดตรงนี้ได้
                        <span className="absolute -bottom-1 right-5 size-2 rotate-45 bg-foreground" aria-hidden="true" />
                    </div>
                )}
            </div>
            <Button
                type="button"
                onClick={onSave}
                aria-label="บันทึกการ์ด"
                className={cn("size-[52px] rounded-[10px] [&_svg:not([class*='size-'])]:size-5", isHighlighted && "rc-download-hint")}
            >
                <Download aria-hidden="true" />
            </Button>
        </div>
    );
}
