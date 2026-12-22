import { PRESETS } from "./constants";
import type { Ornament, TreeChange } from "./types";

type Picture = Pick<Ornament, "preset_key" | "image_url">;

export function ornamentImage({ preset_key, image_url }: Picture): string | null {
    return image_url ?? PRESETS.find((preset) => preset.key === preset_key)?.image ?? null;
}

export function ornamentLabel({ preset_key }: Picture): string {
    return PRESETS.find((preset) => preset.key === preset_key)?.label ?? "รูปที่อัปโหลด";
}

export function applyChange(ornaments: Ornament[], change: TreeChange): Ornament[] {
    if (change.type === "remove") return ornaments.filter(({ id }) => id !== change.id);
    const exists = ornaments.some(({ id }) => id === change.ornament.id);
    return exists
        ? ornaments.map((ornament) => (ornament.id === change.ornament.id ? change.ornament : ornament))
        : [...ornaments, change.ornament];
}
