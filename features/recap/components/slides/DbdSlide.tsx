import { formatCount, RecapTapHints } from "../RecapChrome";

/**
 * DBD has no published brand hex; #8B0000 is decoration only and #CF0C46 is
 * reserved for the big numbers (see the design canvas notes). Text stays white.
 */
const DBD_DEEP_RED = "#8b0000";
const DBD_NUMBER_RED = "#cf0c46";

export function DbdSlide({ killerCount, perkCount, onNext, onPrevious }: {
    killerCount: number | null;
    perkCount: number | null;
    onNext: () => void;
    onPrevious: () => void;
}) {
    const stats = [
        { key: "killer", label: "RANDOM DBD KILLER", count: killerCount },
        { key: "perk", label: "RANDOM DBD PERK", count: perkCount },
    ].filter((stat): stat is { key: string; label: string; count: number } => stat.count !== null);
    const showsSingleStat = stats.length === 1;

    return (
        <>
            <div className="rc-dbd-rise absolute right-0 inset-y-0 w-[110px]" style={{ background: DBD_DEEP_RED }} aria-hidden="true" />
            <div className="rc-dbd-rise absolute right-[110px] inset-y-0 w-[3px]" style={{ background: DBD_NUMBER_RED, animationDelay: ".35s" }} aria-hidden="true" />
            <div className="rc-dbd-scan absolute inset-x-0 top-0 h-px bg-white/55" aria-hidden="true" />

            <div className="absolute top-[104px] left-7 right-7">
                <div className="rc-dbd-fade font-mono font-semibold text-sm tracking-[.22em] text-white">GAME · DEAD BY DAYLIGHT</div>
            </div>
            <h1
                className="rc-dbd-fade absolute top-[196px] left-7 right-10 m-0 text-[36px] font-extrabold leading-[1.25] text-white"
                style={{ animationDelay: ".9s" }}
            >
                คุณคือนักเล่น<span className="block text-[40px]">Dead by Daylight</span>
            </h1>

            <div className="absolute top-[400px] left-7 right-7 flex flex-col">
                {stats.map((stat, statIndex) => {
                    const countText = formatCount(stat.count);
                    const numberSize = showsSingleStat
                        ? (countText.length <= 4 ? 132 : 100)
                        : (countText.length <= 4 ? 84 : 68);
                    return (
                        <div
                            key={stat.key}
                            className="rc-dbd-reveal py-[14px] border-t border-white/18"
                            style={{ animationDelay: `${1.5 + statIndex * 0.25}s` }}
                        >
                            <div className="font-mono font-semibold text-sm tracking-[.12em] text-white">{stat.label}</div>
                            <div className="flex items-baseline gap-[10px] mt-0.5">
                                <span
                                    className="font-kanit font-extrabold leading-none tracking-[-.03em] tabular-nums"
                                    style={{ fontSize: numberSize, color: DBD_NUMBER_RED }}
                                >
                                    {countText}
                                </span>
                                <span className="font-kanit font-bold text-2xl text-white">ครั้ง</span>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="absolute bottom-[104px] left-7 right-7 flex flex-col">
                <p className="rc-dbd-fade m-0 text-base leading-[1.625] text-white" style={{ animationDelay: "2.2s" }}>
                    ผู้ชมเป็นคนสุ่มให้ <span className="font-bold">คุณมีหน้าที่เล่นให้รอด</span>
                </p>
                <RecapTapHints className="mt-4" tone="dbd" onPrevious={onPrevious} onNext={onNext} />
            </div>
        </>
    );
}
