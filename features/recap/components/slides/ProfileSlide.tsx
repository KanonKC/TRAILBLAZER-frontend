import { Clock, FolderUp, HardDrive, LayoutGrid } from "lucide-react";
import type { ReactNode } from "react";
import { RecapProfile } from "../../types";
import { formatCount, pickNumberSize, RecapEyebrow, RecapTapHints } from "../RecapChrome";

const MS_PER_DAY = 86_400_000;

/** Days the channel has been around, counted up to the end of the recap year (or today, if the year is not over). */
export function daysAsMember(memberSince: string, year: number, now: Date = new Date()): number {
    const yearEnd = new Date(Date.UTC(year, 11, 31, 16, 59, 59)); // Bangkok midnight
    const until = Math.min(now.getTime(), yearEnd.getTime());
    return Math.max(1, Math.floor((until - new Date(memberSince).getTime()) / MS_PER_DAY) + 1);
}

/** "25 นาที 45 วินาที" or "1 ชั่วโมง 5 นาที"; two units at most so it stays short. */
export function formatAudioDuration(durationMs: number): string {
    const totalSeconds = Math.round(durationMs / 1000);
    if (totalSeconds < 60) return `${totalSeconds} วินาที`;
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    if (hours > 0) return minutes > 0 ? `${hours} ชั่วโมง ${minutes} นาที` : `${hours} ชั่วโมง`;
    const seconds = totalSeconds % 60;
    return seconds > 0 ? `${minutes} นาที ${seconds} วินาที` : `${minutes} นาที`;
}

function formatSize(sizeMb: number): { value: string; unit: string } {
    if (sizeMb >= 1024) return { value: (sizeMb / 1024).toFixed(1), unit: "GB" };
    return { value: sizeMb.toLocaleString("en-US", { maximumFractionDigits: 1 }), unit: "MB" };
}

function StatCard({ icon, label, value, unit, compact = false, delay }: { icon: ReactNode; label: string; value: string; unit?: string; compact?: boolean; delay: string }) {
    return (
        <div
            className="rc-p-card rounded-2xl border border-border bg-card/70 px-4 py-4 backdrop-blur-sm"
            style={{ animationDelay: delay }}
        >
            <div className="flex items-center gap-2 text-sm text-muted-foreground">{icon}{label}</div>
            <div className="mt-2 flex items-baseline gap-1.5">
                <span className={`font-kanit font-extrabold leading-none tabular-nums ${compact ? "whitespace-nowrap text-[18px]" : "text-[34px]"}`}>{value}</span>
                {unit && <span className="font-kanit text-base font-semibold text-primary">{unit}</span>}
            </div>
        </div>
    );
}

export function ProfileSlide({ year, profile, onNext, onPrevious }: {
    year: number;
    profile: RecapProfile;
    onNext: () => void;
    onPrevious: () => void;
}) {
    const days = formatCount(daysAsMember(profile.memberSince, year));
    const daysSize = pickNumberSize(days, [[3, 116], [5, 88]], 64);
    const joinedText = new Date(profile.memberSince).toLocaleDateString("th-TH", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Bangkok" });
    const hasFiles = profile.uploadedFileCount > 0;
    const size = formatSize(profile.uploadedSizeMb);

    return (
        <>
            <div className="rc-p-up absolute top-24 left-7 right-7">
                <RecapEyebrow icon={<LayoutGrid className="size-4 text-primary" aria-hidden="true" />}>YOUR CHANNEL</RecapEyebrow>
                <h1 className="mt-3 text-[32px] font-bold leading-[1.3]">คุณและ TRAILBLAZER</h1>
            </div>

            <div className="rc-p-up absolute inset-x-7 top-[210px]" style={{ animationDelay: ".3s" }}>
                <div className="text-base text-muted-foreground">เป็นสมาชิกมาแล้ว</div>
                <div className="flex items-baseline gap-2" style={{ filter: "drop-shadow(0 0 22px rgba(249,115,22,.5))" }}>
                    <span className="font-kanit font-extrabold leading-none tracking-[-.03em] tabular-nums" style={{ fontSize: daysSize }}>{days}</span>
                    <span className="font-kanit text-[26px] font-bold text-primary">วัน</span>
                </div>
                <div className="mt-1 text-sm text-muted-foreground">ตั้งแต่ {joinedText}</div>
            </div>

            <div className="absolute inset-x-7 top-[400px] grid grid-cols-2 gap-3">
                <StatCard icon={<LayoutGrid className="size-4" aria-hidden="true" />} label="Widget ที่ตั้งไว้" value={formatCount(profile.widgetCount)} unit="ตัว" delay=".9s" />
                <StatCard icon={<FolderUp className="size-4" aria-hidden="true" />} label="ไฟล์ที่อัปโหลด" value={formatCount(profile.uploadedFileCount)} unit="ไฟล์" delay="1.05s" />
                {hasFiles && (
                    <>
                        <StatCard icon={<HardDrive className="size-4" aria-hidden="true" />} label="พื้นที่ที่ใช้" value={size.value} unit={size.unit} delay="1.2s" />
                        <StatCard icon={<Clock className="size-4" aria-hidden="true" />} label="เสียงทั้งหมด" value={formatAudioDuration(profile.audioDurationMs)} compact delay="1.35s" />
                    </>
                )}
            </div>

            <div className="absolute bottom-[104px] left-7 right-7 flex flex-col">
                <p className="rc-p-up m-0 text-base leading-[1.625]" style={{ animationDelay: "1.7s" }}>
                    ทุกไฟล์ที่คุณอัปโหลด <span className="text-primary font-semibold">คือส่วนหนึ่งของสตรีมของคุณ</span>
                </p>
                <RecapTapHints className="mt-4" onPrevious={onPrevious} onNext={onNext} />
            </div>
        </>
    );
}
