import { ExtendedWidget } from "@/services/widget.service";
import { CountdownFontFamily } from "./fonts";

/** One flat colour, or a linear gradient of two to three shades. */
export type Paint =
    | { type: "solid"; color: string }
    | { type: "gradient"; colors: string[]; angle: number };

export interface CountdownStyle {
    font_family: CountdownFontFamily;
    font_size: number;
    fill: Paint;
    stroke: { enabled: boolean; color: string; width: number };
    glow: { enabled: boolean; color: string; size: number };
    shadow: { enabled: boolean; color: string; blur: number; offset_x: number; offset_y: number };
    background: {
        enabled: boolean;
        fill: Paint;
        opacity: number;
        border_width: number;
        border_color: string;
        border_radius: number;
    };
}

export interface NewYearCountdownConfig {
    id: string;
    style: CountdownStyle;
    finished_message: string | null;
    target_at: string;
    widget: ExtendedWidget;
}

/** What the overlay stream sends. Null means the widget is off and the overlay stays blank. */
export type CountdownOverlayConfig = Pick<NewYearCountdownConfig, "style" | "finished_message" | "target_at"> & {
    server_time: string;
};
