import { RotateCcw, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/brand-logo";
import { ChannelAvatarRing, formatCount, pickNumberSize } from "../RecapChrome";

export function ClosingSlide({ year, channelName, channelAvatarUrl, totalActivations, topWidget, onShare, onReplay }: {
    year: number;
    channelName: string;
    channelAvatarUrl?: string;
    totalActivations: number;
    topWidget: { name: string; count: number } | null;
    onShare: () => void;
    onReplay: () => void;
}) {
    const totalText = formatCount(totalActivations);
    const numberSize = pickNumberSize(totalText, [[6, 58], [7, 50]], 42);

    return (
        <>
            <h1 className="rc-k-up absolute top-[84px] left-7 right-7 m-0 text-center text-[28px] font-bold leading-[1.3]">ปี {year} ของคุณ</h1>

            {/* The still state of this card is the image people save and share. */}
            <div className="rc-k-card absolute top-[140px] left-[69px] w-[252px] h-[448px] rounded-[18px] overflow-hidden bg-background border border-foreground/14 shadow-[0_24px_60px_rgba(0,0,0,.5),0_0_60px_rgba(249,115,22,.18)]">
                <div className="rc-k-top absolute top-5 left-5 right-5 flex items-center gap-[10px]">
                    <ChannelAvatarRing avatarUrl={channelAvatarUrl} sizePx={42} ringPx={2} iconSizePx={18} />
                    <div className="min-w-0">
                        <div className="font-mono font-semibold text-sm tracking-[.2em] text-primary">RECAP {year}</div>
                        <div className="text-xl font-bold leading-[1.3] truncate">{channelName}</div>
                    </div>
                </div>

                <div className="absolute -left-20 top-[112px] w-[412px] h-[150px] -rotate-12">
                    <div className="rc-k-band absolute inset-x-0 top-1.5 h-[7px] bg-primary" aria-hidden="true" />
                    <div className="rc-k-band absolute inset-x-0 top-6 h-[104px]" style={{ background: "linear-gradient(90deg, #f97316, #f59e0b 50%, #eab308)" }} aria-hidden="true" />
                    <div className="absolute inset-x-0 top-6 h-[104px] flex items-center justify-center">
                        <div className="rc-k-number flex items-baseline gap-1.5 text-primary-foreground">
                            <span className="font-kanit font-extrabold leading-none tracking-[-.035em] tabular-nums" style={{ fontSize: numberSize }}>{totalText}</span>
                            <span className="font-kanit font-bold text-base">ครั้ง</span>
                        </div>
                    </div>
                </div>

                <div className="rc-k-bottom absolute top-[286px] left-5 right-5">
                    <div className="text-sm text-muted-foreground leading-normal">ครั้งที่ Widget ทำงานแทนคุณตลอดปี</div>
                    {topWidget && (
                        <div className="mt-[10px] pt-[10px] border-t border-foreground/12">
                            <div className="text-sm text-muted-foreground">Widget ที่ทำงานหนักที่สุด</div>
                            <div className="text-base font-bold leading-[1.4]">{topWidget.name}</div>
                            <div className="font-kanit text-lg font-bold text-primary tabular-nums">{formatCount(topWidget.count)} ครั้ง</div>
                        </div>
                    )}
                </div>

                <div className="absolute bottom-4 left-5 right-5 flex justify-between items-center gap-2 text-sm">
                    <span className="font-mono font-semibold tracking-[-.04em] text-foreground">trailblazer.bz</span>
                    <BrandLogo />
                </div>
            </div>

            <p className="rc-k-up absolute top-[604px] left-7 right-7 m-0 text-center text-[15px] leading-[1.6]" style={{ animationDelay: "1.1s" }}>
                ขอบคุณที่สตรีมกับ TRAILBLAZER <span className="text-primary font-semibold">แล้วเจอกันปีหน้า</span>
            </p>

            <div className="rc-k-up absolute bottom-10 left-7 right-[90px] flex items-center gap-[10px]" style={{ animationDelay: "1.3s" }}>
                <Button type="button" variant="secondary" onClick={onShare} className="flex-1 h-[52px] rounded-[10px] border-border text-[15px] font-semibold gap-2">
                    <Share2 aria-hidden="true" />
                    แชร์
                </Button>
                <Button type="button" variant="ghost" onClick={onReplay} className="flex-1 h-[52px] rounded-[10px] border-border text-[15px] font-semibold gap-2">
                    <RotateCcw aria-hidden="true" />
                    ดูอีกครั้ง
                </Button>
            </div>
        </>
    );
}
