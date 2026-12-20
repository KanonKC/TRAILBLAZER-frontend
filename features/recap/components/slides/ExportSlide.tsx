import { ChevronUp, Upload } from "lucide-react";
import { formatCount, pickNumberSize, RecapEyebrow, RecapTapHints } from "../RecapChrome";

/** Stagger for the two chevrons rising in each of the three background lanes. */
const CHEVRON_LANES = [
    { firstDelay: "0s", secondDelay: ".9s" },
    { firstDelay: ".45s", secondDelay: "1.35s" },
    { firstDelay: ".2s", secondDelay: "1.1s" },
];

export function ExportSlide({ iconColor, exportCount, onNext, onPrevious }: {
    /** The widget's own theme color. */
    iconColor?: string;
    exportCount: number;
    onNext: () => void;
    onPrevious: () => void;
}) {
    const countText = formatCount(exportCount);
    const numberSize = pickNumberSize(countText, [[3, 140], [5, 104], [6, 84], [7, 72]], 58);

    return (
        <>
            <div className="rc-e-shift absolute top-[250px] inset-x-0 h-[230px] flex justify-around opacity-40" aria-hidden="true">
                {CHEVRON_LANES.map((lane) => (
                    <div key={lane.firstDelay} className="relative w-8 h-[230px]">
                        <ChevronUp className="rc-e-chevron absolute left-0 top-[120px] size-8 text-primary" strokeWidth={2.5} style={{ animationDelay: lane.firstDelay }} />
                        <ChevronUp className="rc-e-chevron absolute left-0 top-[120px] size-8 text-[#f59e0b]" strokeWidth={2.5} style={{ animationDelay: lane.secondDelay }} />
                    </div>
                ))}
            </div>

            <div className="rc-e-up rc-e-shift absolute top-24 left-7 right-7">
                <RecapEyebrow icon={<Upload className="size-4" style={{ color: iconColor }} aria-hidden="true" />}>AUTO-EXPORT TO YOUTUBE</RecapEyebrow>
                <h1 className="mt-3 text-[32px] font-bold leading-[1.3]">ส่งวิดีโอขึ้น YouTube ให้อัตโนมัติ</h1>
            </div>

            <div className="rc-e-shift absolute top-[310px] inset-x-0 flex justify-center">
                <div className="rc-e-number flex items-baseline gap-[10px]" style={{ filter: "drop-shadow(0 0 22px rgba(249,115,22,.55))" }}>
                    <span className="font-kanit font-extrabold leading-none tracking-[-.035em] tabular-nums text-foreground" style={{ fontSize: numberSize }}>{countText}</span>
                    <span className="font-kanit font-bold text-[28px] text-primary">ครั้ง</span>
                </div>
            </div>

            <div className="rc-e-shift absolute top-[500px] left-7 right-7">
                <div className="relative h-[18px] rounded-full bg-muted overflow-hidden">
                    <div className="rc-e-fill absolute inset-0 rounded-full" style={{ background: "linear-gradient(90deg, #f97316, #f59e0b 50%, #eab308)" }} aria-hidden="true" />
                </div>
                <div className="relative mt-[10px] h-5 font-mono font-semibold text-sm tracking-[.16em] text-muted-foreground">
                    <span className="rc-e-uploading absolute left-0 top-0 opacity-0">UPLOADING</span>
                    <span className="rc-e-done absolute left-0 top-0 text-primary">DONE · YOUTUBE</span>
                </div>
            </div>

            <div className="rc-e-shift absolute bottom-[104px] left-7 right-7 flex flex-col">
                <p className="rc-e-up m-0 text-base leading-[1.625]" style={{ animationDelay: "1.7s" }}>
                    คุณพักผ่อน <span className="text-primary font-semibold">Widget ก็ยังทำงานต่อ</span>
                </p>
                <RecapTapHints className="mt-4" onPrevious={onPrevious} onNext={onNext} />
            </div>
        </>
    );
}
