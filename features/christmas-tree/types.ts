import type { ExtendedWidget } from "@/services/widget.service";

export interface Ornament {
    id: string;
    /** One of the ready-made decorations. Null when the visitor uploaded a picture. */
    preset_key: string | null;
    image_url: string | null;
    /** Centre of the ornament, as a 0-1 fraction of the canvas. */
    x: number;
    y: number;
    scale: number;
    updated_at: string;
}

export interface ChristmasTreeConfig {
    id: string;
    public_key: string;
    accepting: boolean;
    ornaments: Ornament[];
    widget: ExtendedWidget;
}

export interface PublicTree {
    accepting: boolean;
    ornaments: Ornament[];
    /** The ornament this device already placed, if any. */
    mine: Ornament | null;
}

export type TreeChange = { type: "upsert"; ornament: Ornament } | { type: "remove"; id: string };

export type Placement = Pick<Ornament, "x" | "y" | "scale">;
