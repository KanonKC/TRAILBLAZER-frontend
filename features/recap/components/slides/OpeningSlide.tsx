import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChannelAvatarRing, formatCount, pickNumberSize } from "../RecapChrome";

export function OpeningSlide({ year, channelName, channelAvatarUrl, totalActivations, onStart }: {
    year: number;
    channelName: string;
    channelAvatarUrl?: string;
    totalActivations: number;
    onStart: () => void;
}) {
    const totalText = formatCount(totalActivations);
    const numberSize = pickNumberSize(totalText, [[5, 116], [6, 96], [7, 80]], 64);

    return (
        <>
            <div className="absolute left-[195px] top-[420px] size-0" aria-hidden="true">
                <div className="rc-o-ring absolute -left-[190px] -top-[190px] size-[380px] rounded-full border border-primary/25" style={{ animationDelay: ".3s" }} />
                <div className="rc-o-ring absolute -left-[140px] -top-[140px] size-[280px] rounded-full border-2 border-primary/40" style={{ animationDelay: ".18s" }} />
                <div
                    className="rc-o-ring absolute -left-[92px] -top-[92px] size-[184px] rounded-full"
                    style={{ animationDelay: ".06s", background: "radial-gradient(circle, rgba(249,115,22,.45), rgba(249,115,22,0) 70%)" }}
                />
            </div>

            <div className="rc-o-up absolute top-24 left-7 right-7">
                <div className="font-mono font-semibold text-sm tracking-[.2em] text-primary">RECAP {year}</div>
                <div className="mt-[14px] flex items-center gap-[14px]">
                    <ChannelAvatarRing avatarUrl={channelAvatarUrl} sizePx={60} iconSizePx={26} />
                    <div className="min-w-0">
                        <div className="text-base text-muted-foreground">ปี {year} ของ</div>
                        <div className="text-[28px] font-bold leading-[1.3] truncate">{channelName}</div>
                    </div>
                </div>
            </div>

            <div className="absolute inset-x-0 top-[350px] flex flex-col items-center">
                <div style={{ filter: "drop-shadow(0 0 24px rgba(249,115,22,.6))" }}>
                    <div
                        className="rc-o-zoom font-kanit font-extrabold leading-none tracking-[-.03em] tabular-nums text-foreground"
                        style={{ fontSize: numberSize, animationDelay: ".1s" }}
                    >
                        {totalText}
                    </div>
                </div>
                <div className="rc-o-up mt-1.5 font-kanit text-[28px] font-semibold text-primary" style={{ animationDelay: "1.2s" }}>ครั้ง</div>
            </div>

            <div className="absolute bottom-[104px] left-7 right-7 flex flex-col">
                <p className="rc-o-up m-0 mb-6 text-base leading-[1.625] text-center" style={{ animationDelay: "1.7s" }}>
                    จำนวนครั้งที่ Widget ทำงานแทนคุณตลอดปี{" "}
                    <span className="text-primary font-semibold">คุณสตรีม ส่วนที่เหลือ Widget ช่วยเอง</span>
                </p>
                <Button
                    type="button"
                    onClick={onStart}
                    className="rc-o-up h-[52px] rounded-[10px] text-base font-semibold gap-2 [&_svg:not([class*='size-'])]:size-[18px]"
                    style={{ animationDelay: "2.1s" }}
                >
                    เริ่มดู
                    <ArrowRight aria-hidden="true" />
                </Button>
                <div className="rc-o-up mt-3 text-center text-sm text-muted-foreground" style={{ animationDelay: "2.3s" }}>
                    แตะที่ไหนก็ได้เพื่อไปต่อ
                </div>
            </div>
        </>
    );
}
