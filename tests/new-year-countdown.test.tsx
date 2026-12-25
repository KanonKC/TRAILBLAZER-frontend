import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CountdownDisplay } from "@/features/new-year-countdown/components/CountdownDisplay";
import { NewYearCountdownWidget } from "@/features/new-year-countdown/components/NewYearCountdownWidget";
import { PaintInput } from "@/features/new-year-countdown/components/StyleControls";
import { effectsToFilter, paintToCss, secondsUntil, splitSeconds, withPaintType } from "@/features/new-year-countdown/countdown";
import { useCountdownOverlay } from "@/features/new-year-countdown/hooks/useCountdownOverlay";
import { CountdownStyle, NewYearCountdownConfig } from "@/features/new-year-countdown/types";
import { WidgetTypeMeta } from "@/services/widget.service";

vi.mock("@/features/new-year-countdown/fonts", () => ({ fontStyle: () => ({}), COUNTDOWN_FONTS: ["Kanit"] }));

const { createNewYearCountdown } = vi.hoisted(() => ({ createNewYearCountdown: vi.fn() }));
vi.mock("@/features/new-year-countdown/api/newYearCountdown.api", async (importOriginal) => ({
    ...(await importOriginal<object>()),
    createNewYearCountdown,
}));
vi.mock("@/components/user-context", () => ({ useUser: () => ({ user: { id: "user-1" }, isLoading: false }) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/components/widget/QuotaMeter", () => ({ QuotaMeter: () => null }));

const TARGET = "2027-01-01T00:00:00+07:00";
const target = new Date(TARGET).getTime();

const style: CountdownStyle = {
    font_family: "Kanit",
    font_size: 96,
    fill: { type: "solid", color: "#ffffff" },
    stroke: { enabled: false, color: "#000000", width: 4 },
    glow: { enabled: false, color: "#fbbf24", size: 16 },
    shadow: { enabled: false, color: "#000000", blur: 8, offset_x: 2, offset_y: 4 },
    background: { enabled: false, fill: { type: "solid", color: "#0f172a" }, opacity: 80, border_width: 0, border_color: "#fbbf24", border_radius: 24 },
};

describe("countdown maths", () => {
    it("reaches zero exactly at midnight in Thailand, not a moment earlier", () => {
        expect(new Date(TARGET).toISOString()).toBe("2026-12-31T17:00:00.000Z");
        expect(secondsUntil(TARGET, target - 1)).toBe(1);
        expect(secondsUntil(TARGET, target)).toBe(0);
        expect(secondsUntil(TARGET, target + 60_000)).toBe(0);
    });

    it("splits into days, hours, minutes and seconds", () => {
        expect(splitSeconds(9 * 86_400 + 8 * 3_600 + 7 * 60 + 6)).toEqual({ days: 9, hours: 8, minutes: 7, seconds: 6 });
        expect(splitSeconds(86_399)).toEqual({ days: 0, hours: 23, minutes: 59, seconds: 59 });
    });
});

describe("countdown style", () => {
    it("keeps the picked colour when switching between solid and gradient", () => {
        const gradient = withPaintType({ type: "solid", color: "#112233" }, "gradient");
        expect(gradient).toEqual({ type: "gradient", colors: ["#112233", "#ffffff"], angle: 180 });
        expect(withPaintType(gradient, "solid")).toEqual({ type: "solid", color: "#112233" });
        expect(paintToCss(gradient)).toBe("linear-gradient(180deg, #112233, #ffffff)");
    });

    it("applies only the effects that are on", () => {
        expect(effectsToFilter(style)).toBeUndefined();
        expect(effectsToFilter({ ...style, shadow: { ...style.shadow, enabled: true } })).toBe("drop-shadow(2px 4px 4px #000000)");
    });

    it("stops offering more shades at three", () => {
        vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
        const { rerender } = render(<PaintInput label="สี" value={{ type: "gradient", colors: ["#111111", "#222222"], angle: 0 }} onChange={vi.fn()} />);
        expect(screen.getByRole("button", { name: "เพิ่มเฉดสี" })).toBeInTheDocument();
        rerender(<PaintInput label="สี" value={{ type: "gradient", colors: ["#111111", "#222222", "#333333"], angle: 0 }} onChange={vi.fn()} />);
        expect(screen.queryByRole("button", { name: "เพิ่มเฉดสี" })).not.toBeInTheDocument();
    });

    it("swaps the numbers for the message only at zero, and only when there is one", () => {
        const { container, rerender } = render(<CountdownDisplay style={style} secondsLeft={1} finishedMessage="สวัสดีปีใหม่" />);
        expect(container).toHaveTextContent("00วัน00ชั่วโมง00นาที01วินาที");
        rerender(<CountdownDisplay style={style} secondsLeft={0} finishedMessage="สวัสดีปีใหม่" />);
        expect(container).toHaveTextContent("สวัสดีปีใหม่");
        rerender(<CountdownDisplay style={style} secondsLeft={0} finishedMessage={null} />);
        expect(container).toHaveTextContent("00วัน00ชั่วโมง00นาที00วินาที");
    });
});

describe("countdown overlay", () => {
    let send: (config: unknown) => void;

    beforeEach(() => {
        vi.stubGlobal("EventSource", class {
            onopen = null;
            onerror = null;
            addEventListener(name: string, listener: (event: { data: string }) => void) {
                if (name === "config") send = (config) => listener({ data: JSON.stringify(config) });
            }
            close() {}
        });
    });

    it("follows the server clock when this computer's clock is wrong, and clears when switched off", () => {
        vi.useFakeTimers();
        try {
            // This computer runs 30 seconds behind
            vi.setSystemTime(target - 40_000);
            const { result } = renderHook(() => useCountdownOverlay("user-1", "secret"));
            expect(result.current.config).toBeNull();

            act(() => send({ style, finished_message: null, target_at: TARGET, server_time: new Date(target - 10_000).toISOString() }));
            act(() => { vi.advanceTimersByTime(0); });
            expect(result.current.secondsLeft).toBe(10);
            act(() => { vi.advanceTimersByTime(3_000); });
            expect(result.current.secondsLeft).toBe(7);
            act(() => { vi.advanceTimersByTime(20_000); });
            expect(result.current.secondsLeft).toBe(0);

            act(() => send(null));
            expect(result.current.config).toBeNull();
        } finally { vi.useRealTimers(); }
    });
});

describe("countdown quick start", () => {
    it("opens after switching the widget on, and leads through OBS to the settings", async () => {
        vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
        const config = {
            id: "countdown-1", style, finished_message: null, target_at: TARGET,
            widget: { id: "widget-1", enabled: true, overlay_key: "secret", widget_type: { cost: 1 } },
        } as NewYearCountdownConfig;
        createNewYearCountdown.mockResolvedValue(config);
        render(<NewYearCountdownWidget initialConfig={null} widgetType={{ display_name: "New Year Countdown" } as WidgetTypeMeta} />);
        expect(screen.queryByRole("tab", { name: "เริ่มต้นใช้งาน" })).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: /เปิดใช้งาน/ }));
        await waitFor(() => expect(screen.getByRole("tab", { name: "เริ่มต้นใช้งาน" })).toHaveAttribute("aria-selected", "true"));
        for (const title of ["เปิดใช้งานวิดเจ็ต", "นำโอเวอร์เลย์ไปใส่ใน OBS", "แต่งให้เข้ากับช่อง"]) {
            expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
        }

        fireEvent.click(screen.getByRole("button", { name: /ไปที่.*ตั้งค่า/ }));
        expect(screen.getByRole("tab", { name: "ตั้งค่า" })).toHaveAttribute("aria-selected", "true");
    });
});
