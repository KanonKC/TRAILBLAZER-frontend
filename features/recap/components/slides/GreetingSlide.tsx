import { MessageCircle } from "lucide-react";
import { formatCount, pickNumberSize, RecapEyebrow, RecapTapHints } from "../RecapChrome";

const CHAT_BUBBLES = [
    { delay: ".05s", align: "self-end", width: 150, className: "bg-muted" },
    { delay: ".17s", align: "self-start", width: 210, className: "bg-card border border-foreground/12" },
    { delay: ".29s", align: "self-end", width: 110, className: "bg-primary/28" },
    { delay: ".41s", align: "self-start", width: 170, className: "bg-muted" },
];

export function GreetingSlide({ iconColor, greetingCount, onNext, onPrevious }: {
    /** The widget's own theme color. */
    iconColor?: string;
    greetingCount: number;
    onNext: () => void;
    onPrevious: () => void;
}) {
    const countText = formatCount(greetingCount);
    const numberSize = pickNumberSize(countText, [[3, 112], [5, 88], [6, 70], [7, 58]], 48);

    return (
        <>
            <div className="rc-g-up absolute top-24 left-7 right-7">
                <RecapEyebrow icon={<MessageCircle className="size-4" style={{ color: iconColor }} aria-hidden="true" />}>GREETING MESSAGE</RecapEyebrow>
                <h1 className="mt-3 text-[32px] font-bold leading-[1.3]">ทักทายผู้ชมให้คุณไปแล้ว</h1>
            </div>

            <div className="absolute top-[230px] left-7 right-7 h-[226px] flex flex-col justify-end gap-[10px]" aria-hidden="true">
                {CHAT_BUBBLES.map((bubble) => (
                    <div
                        key={bubble.delay}
                        className={`rc-g-in h-[34px] rounded-full ${bubble.align} ${bubble.className}`}
                        style={{ width: bubble.width, animationDelay: bubble.delay }}
                    />
                ))}
            </div>

            <div
                className="rc-g-pop trailblazer-gradient absolute top-[470px] left-7 inline-flex items-baseline gap-[10px] pt-5 pb-[22px] px-[30px] rounded-[40px_40px_40px_10px] text-primary-foreground shadow-[0_0_60px_rgba(249,115,22,.4)]"
                style={{ animationDelay: ".1s" }}
            >
                <span className="font-kanit font-extrabold leading-none tracking-[-.035em] tabular-nums" style={{ fontSize: numberSize }}>{countText}</span>
                <span className="font-kanit font-bold text-[26px]">ครั้ง</span>
            </div>

            <div className="absolute bottom-[104px] left-7 right-7 flex flex-col">
                <p className="rc-g-up m-0 text-base leading-[1.625]" style={{ animationDelay: "1.6s" }}>
                    คุณไม่ต้องพิมพ์ &quot;สวัสดี&quot; เองสักครั้ง{" "}
                    <span className="text-primary font-semibold">มือว่างไปทำอย่างอื่นได้เยอะเลย</span>
                </p>
                <RecapTapHints className="mt-4" onPrevious={onPrevious} onNext={onNext} />
            </div>
        </>
    );
}
