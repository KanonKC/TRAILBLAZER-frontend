import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/brand-logo";
import { ChannelAvatarRing } from "../RecapChrome";

/** Shown when no widget ran for the channel during the year. */
export function EmptySlide({ year, channelName, channelAvatarUrl, onGoHome }: {
    year: number;
    channelName: string;
    channelAvatarUrl?: string;
    onGoHome: () => void;
}) {
    return (
        <>
            <div className="absolute top-[30px] left-5 h-11 flex items-center">
                <span className="text-[15px]"><BrandLogo /></span>
            </div>

            <div className="absolute top-[100px] left-7 right-7">
                <div className="rc-em-up font-mono font-semibold text-sm tracking-[.2em] text-primary">{`RECAP ${year} ///`}</div>
                <div className="rc-em-up mt-[14px] flex items-center gap-[14px]" style={{ animationDelay: ".1s" }}>
                    <ChannelAvatarRing avatarUrl={channelAvatarUrl} sizePx={60} iconSizePx={26} />
                    <div className="min-w-0 text-[30px] font-bold leading-[1.3]">
                        <span className="block text-base font-medium text-muted-foreground">ปี {year} ของ</span>
                        <span className="block truncate">{channelName}</span>
                    </div>
                </div>
            </div>

            <div className="absolute -left-[125px] top-[300px] w-[640px] h-[260px] -rotate-12">
                <div className="rc-em-wipe absolute inset-x-0 top-[30px] h-[200px] border-y-2 border-primary/60 bg-card" aria-hidden="true" />
                <div className="absolute left-[150px] right-[150px] top-[30px] h-[200px] flex flex-col justify-center">
                    <h1 className="rc-em-up m-0 font-kanit text-[34px] font-bold leading-[1.25]" style={{ animationDelay: ".5s" }}>ปี {year} ยังเงียบอยู่</h1>
                    <div className="rc-em-up font-kanit text-[26px] font-bold text-primary leading-[1.3]" style={{ animationDelay: ".7s" }}>ปีหน้าเริ่มกันใหม่</div>
                </div>
            </div>

            <div className="rc-em-up absolute bottom-10 left-7 right-7" style={{ animationDelay: "1s" }}>
                <Button type="button" onClick={onGoHome} className="w-full h-[52px] rounded-[10px] text-base font-semibold">
                    กลับหน้าหลัก
                </Button>
            </div>
        </>
    );
}
