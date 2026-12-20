import { Play, Video } from "lucide-react";
import { formatCount, pickNumberSize, RecapEyebrow, RecapTapHints } from "../RecapChrome";

export function ClipSlide({ iconColor, shoutoutCount, onNext, onPrevious }: {
    /** The widget's own theme color. */
    iconColor?: string;
    shoutoutCount: number;
    onNext: () => void;
    onPrevious: () => void;
}) {
    const countText = formatCount(shoutoutCount);
    const numberSize = pickNumberSize(countText, [[3, 120], [5, 74], [6, 62], [7, 54]], 44);

    return (
        <>
            <div className="rc-f-up absolute top-24 left-7 right-7">
                <RecapEyebrow icon={<Video className="size-4" style={{ color: iconColor }} aria-hidden="true" />}>CLIP SHOUTOUT</RecapEyebrow>
                <h1 className="mt-3 text-[32px] font-bold leading-[1.3]">ชู Clip ตอบแทนคนที่ Raid มาให้</h1>
            </div>

            <div className="absolute left-[45px] top-[340px] w-[300px] h-[176px] [perspective:900px]">
                <div
                    className="rc-f-left absolute inset-0 rounded-[18px] bg-muted"
                    style={{ transform: "translate(-18px,-16px) rotate(-9deg)" }}
                    aria-hidden="true"
                />
                <div
                    className="rc-f-right absolute inset-0 rounded-[18px] border-2 border-primary/60"
                    style={{ transform: "translate(16px,-6px) rotate(7deg)", animationDelay: ".08s" }}
                    aria-hidden="true"
                />
                <div
                    className="rc-f-flip trailblazer-gradient absolute inset-0 rounded-[18px] shadow-[0_0_60px_rgba(249,115,22,.4)] text-primary-foreground flex items-center justify-center gap-[10px]"
                    style={{ animationDelay: ".1s" }}
                >
                    <Play className="absolute top-[14px] left-4 size-[22px] fill-primary-foreground" aria-hidden="true" />
                    <span className="font-kanit font-extrabold leading-none tracking-[-.035em] tabular-nums" style={{ fontSize: numberSize }}>{countText}</span>
                    <span className="font-kanit font-bold text-[28px] pt-7">ครั้ง</span>
                </div>
            </div>

            <div className="absolute bottom-[104px] left-7 right-7 flex flex-col">
                <p className="rc-f-up m-0 text-base leading-[1.625]" style={{ animationDelay: "1.7s" }}>
                    ตอบแทนน้ำใจเพื่อนร่วมวงการ <span className="text-primary font-semibold">โดยที่คุณไม่ต้องกดสักปุ่ม</span>
                </p>
                <RecapTapHints className="mt-4" onPrevious={onPrevious} onNext={onNext} />
            </div>
        </>
    );
}
