import { Image as ImageIcon } from "lucide-react";
import { formatCount, pickNumberSize, RecapEyebrow, RecapTapHints } from "../RecapChrome";

export function DropSlide({ iconColor, dropCount, onNext, onPrevious }: {
    /** The widget's own theme color. */
    iconColor?: string;
    dropCount: number;
    onNext: () => void;
    onPrevious: () => void;
}) {
    const countText = formatCount(dropCount);
    const numberSize = pickNumberSize(countText, [[3, 116], [5, 80], [6, 64], [7, 54]], 44);

    return (
        <>
            <div className="rc-d-up absolute top-24 left-7 right-7">
                <RecapEyebrow icon={<ImageIcon className="size-4" style={{ color: iconColor }} aria-hidden="true" />}>DROP IMAGE</RecapEyebrow>
                <h1 className="mt-3 text-[34px] font-bold leading-[1.3]">ปล่อยภาพลงจอให้คุณ</h1>
            </div>

            <div
                className="rc-d-drop trailblazer-gradient absolute left-[45px] top-[450px] w-[300px] h-[150px] rounded-[20px] shadow-[0_0_60px_rgba(249,115,22,.4)] text-primary-foreground flex items-center justify-center gap-[10px]"
                style={{ animationDelay: ".1s" }}
            >
                <span className="font-kanit font-extrabold leading-none tracking-[-.035em] tabular-nums" style={{ fontSize: numberSize }}>{countText}</span>
                <span className="font-kanit font-bold text-[26px] pt-[22px]">ครั้ง</span>
            </div>
            <div className="rc-d-drop absolute left-[60px] top-[386px] size-16 rounded-[14px] bg-primary" style={{ animationDelay: ".55s" }} aria-hidden="true" />
            <div className="rc-d-drop absolute left-[150px] top-[410px] w-[104px] h-10 rounded-full bg-muted border border-foreground/16 box-border" style={{ animationDelay: ".7s" }} aria-hidden="true" />
            <div className="rc-d-drop absolute left-[282px] top-[404px] size-[46px] rounded-full border-[3px] border-foreground box-border" style={{ animationDelay: ".85s" }} aria-hidden="true" />
            <div className="rc-d-floor absolute left-7 right-7 top-[600px] h-0.5 bg-foreground/30" aria-hidden="true" />

            <div className="absolute bottom-[104px] left-7 right-7 flex flex-col">
                <p className="rc-d-up m-0 text-base leading-[1.625]" style={{ animationDelay: "1.7s" }}>
                    ทำงานทุกครั้งที่ถูกเรียก <span className="text-primary font-semibold">ไม่เคยบ่นสักคำ</span>
                </p>
                <RecapTapHints className="mt-4" onPrevious={onPrevious} onNext={onNext} />
            </div>
        </>
    );
}
