import { MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { RecapPerson } from "../../types";
import { AVATAR_TONES, formatCount, RecapAvatar, RecapEyebrow, RecapTapHints } from "../RecapChrome";

const MAX_ROWS = 5;
const MIN_BAR_PERCENT = 38;

export function GreetingRankSlide({ iconColor, topViewers, onNext, onPrevious }: {
    /** The widget's own theme color. */
    iconColor?: string;
    topViewers: RecapPerson[];
    onNext: () => void;
    onPrevious: () => void;
}) {
    const rankedViewers = topViewers.slice(0, MAX_ROWS);
    const highestCount = rankedViewers[0]?.count || 1;

    return (
        <>
            <div className="rc-r-up absolute top-24 left-7 right-7">
                <RecapEyebrow icon={<MessageCircle className="size-4" style={{ color: iconColor }} aria-hidden="true" />}>GREETING MESSAGE</RecapEyebrow>
                <h1 className="mt-[10px] text-[28px] font-bold leading-[1.35]">แฟนประจำที่ทักเยอะที่สุด</h1>
            </div>

            <ol className="absolute top-[210px] left-6 right-6 m-0 p-0 list-none flex flex-col gap-2">
                {rankedViewers.map((viewer, rankIndex) => {
                    const isTop = rankIndex === 0;
                    // Bars race in from the bottom rank up, so #1 lands last.
                    const entranceDelay = `${0.2 + (rankedViewers.length - 1 - rankIndex) * 0.14}s`;
                    const barPercent = Math.max(MIN_BAR_PERCENT, Math.round((viewer.count / highestCount) * 100));
                    const fontSize = isTop ? 19 : 15;

                    return (
                        <li
                            key={viewer.name}
                            className="rc-r-row flex items-center gap-[10px]"
                            style={{ animationDelay: entranceDelay, height: isTop ? 72 : 52 }}
                        >
                            <div
                                className={cn("flex-none rounded-full box-border", isTop && "trailblazer-gradient")}
                                style={{ width: isTop ? 64 : 48, height: isTop ? 64 : 48, padding: isTop ? 3 : 0 }}
                            >
                                <RecapAvatar
                                    name={viewer.name}
                                    avatarUrl={viewer.avatarUrl}
                                    toneColor={AVATAR_TONES[rankIndex % AVATAR_TONES.length]}
                                    initialClassName="text-lg"
                                />
                            </div>
                            <div className="relative flex-1 min-w-0 h-full">
                                <div
                                    className={cn("rc-r-bar absolute inset-y-0 left-0 rounded-xl", isTop ? "shadow-[0_0_40px_rgba(249,115,22,.4)]" : "bg-muted")}
                                    style={{
                                        animationDelay: entranceDelay,
                                        width: `${barPercent}%`,
                                        background: isTop ? "linear-gradient(90deg, #f97316, #f59e0b 50%, #eab308)" : undefined,
                                    }}
                                    aria-hidden="true"
                                />
                                <div className={cn("relative h-full flex items-center gap-2 px-[14px]", isTop ? "text-primary-foreground" : "text-foreground")}>
                                    <span className="font-mono text-sm font-semibold opacity-75">0{rankIndex + 1}</span>
                                    <span className="flex-1 min-w-0 font-bold truncate" style={{ fontSize }}>
                                        {viewer.name}
                                    </span>
                                    <span className="font-kanit font-bold tabular-nums" style={{ fontSize }}>{formatCount(viewer.count)}</span>
                                </div>
                            </div>
                        </li>
                    );
                })}
            </ol>

            <div className="absolute bottom-[104px] left-7 right-7 flex flex-col gap-[14px]">
                <p className="rc-r-up m-0 text-base leading-[1.625]" style={{ animationDelay: "1.6s" }}>
                    เจอกันในแชทบ่อยขนาดนี้ <span className="text-primary font-semibold">ถือว่าเป็นเพื่อนบ้านกันแล้ว</span>
                </p>
                <RecapTapHints className="-my-1" onPrevious={onPrevious} onNext={onNext} />
            </div>
        </>
    );
}
