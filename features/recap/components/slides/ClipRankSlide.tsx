import { CSSProperties } from "react";
import { Video } from "lucide-react";
import { RecapPerson } from "../../types";
import { ChannelAvatarRing, RecapAvatar, RecapEyebrow, RecapTapHints } from "../RecapChrome";

const MAX_RAIDERS = 3;
const RAIDER_TONES = ["#831843", "#134e4a", "#1e3a8a"];
/** Where each raider settles on the orbit, and where it flies in from. */
const ORBIT_SLOTS = [
    { left: 0, top: 14, size: 82, fromX: "-260px", fromY: "-220px" },
    { left: 232, top: 70, size: 62, fromX: "260px", fromY: "-120px" },
    { left: 52, top: 186, size: 56, fromX: "-220px", fromY: "260px" },
];

export function ClipRankSlide({ iconColor, topRaiders, channelAvatarUrl, onNext, onPrevious }: {
    /** The widget's own theme color. */
    iconColor?: string;
    topRaiders: RecapPerson[];
    channelAvatarUrl?: string;
    onNext: () => void;
    onPrevious: () => void;
}) {
    const rankedRaiders = topRaiders.slice(0, MAX_RAIDERS);

    return (
        <>
            <div className="rc-x-up absolute top-24 left-7 right-7">
                <RecapEyebrow icon={<Video className="size-4" style={{ color: iconColor }} aria-hidden="true" />}>CLIP SHOUTOUT</RecapEyebrow>
                <h1 className="mt-[10px] text-[26px] font-bold leading-[1.35]">Streamer ที่ Raid มาให้คุณเยอะที่สุด</h1>
            </div>

            <div className="absolute left-[45px] top-[214px] w-[300px] h-[250px]">
                <div className="rc-x-orbit absolute left-[35px] top-[10px] size-[230px] rounded-full border border-dashed border-primary/50" aria-hidden="true" />
                <div className="rc-x-orbit absolute left-[114px] top-[89px]">
                    <ChannelAvatarRing avatarUrl={channelAvatarUrl} sizePx={72} iconSizePx={28} />
                </div>
                {rankedRaiders.map((raider, rankIndex) => {
                    const slot = ORBIT_SLOTS[rankIndex];
                    const isTop = rankIndex === 0;
                    const arrivalStyle = {
                        "--rc-from-x": slot.fromX,
                        "--rc-from-y": slot.fromY,
                        animationDelay: `${0.5 + (rankedRaiders.length - 1 - rankIndex) * 0.2}s`,
                        left: slot.left,
                        top: slot.top,
                        width: slot.size,
                        height: slot.size,
                    } as CSSProperties;

                    return (
                        <div key={raider.name} className="rc-x-arrive absolute" style={arrivalStyle}>
                            <RecapAvatar
                                name={raider.name}
                                avatarUrl={raider.avatarUrl}
                                toneColor={RAIDER_TONES[rankIndex]}
                                initialClassName="text-[22px]"
                                className="border-[3px]"
                                style={{ borderColor: isTop ? "var(--primary)" : "var(--background)" }}
                            />
                            <div
                                className="absolute -right-1 -bottom-1 size-6 rounded-full text-primary-foreground font-mono font-semibold text-sm flex items-center justify-center"
                                style={{ background: isTop ? "var(--primary)" : "var(--foreground)" }}
                            >
                                {rankIndex + 1}
                            </div>
                        </div>
                    );
                })}
            </div>

            <ol className="absolute top-[478px] left-7 right-7 m-0 p-0 list-none">
                {rankedRaiders.map((raider, rankIndex) => {
                    const isTop = rankIndex === 0;
                    return (
                        <li
                            key={raider.name}
                            className="rc-x-up flex items-center gap-3 h-11 border-b border-border"
                            style={{ animationDelay: `${1.2 + rankIndex * 0.1}s` }}
                        >
                            <span className="font-mono font-semibold text-sm text-muted-foreground w-[22px]">0{rankIndex + 1}</span>
                            <span
                                className={`flex-1 min-w-0 font-bold truncate ${isTop ? "text-primary" : "text-foreground"}`}
                                style={{ fontSize: isTop ? 19 : 16 }}
                            >
                                {raider.name}
                            </span>
                            <span className="font-kanit text-lg font-bold tabular-nums">
                                Raid {raider.count} <span className="text-sm text-muted-foreground">ครั้ง</span>
                            </span>
                        </li>
                    );
                })}
            </ol>

            <div className="absolute bottom-[104px] left-7 right-7 flex flex-col gap-[14px]">
                <p className="rc-x-up m-0 text-base leading-[1.625]" style={{ animationDelay: "1.6s" }}>
                    คนที่ส่งผู้ชมมาให้คุณมากที่สุด <span className="text-primary font-semibold">ลองแวะไปทักกลับดูสักที</span>
                </p>
                <RecapTapHints className="-my-1" onPrevious={onPrevious} onNext={onNext} />
            </div>
        </>
    );
}
