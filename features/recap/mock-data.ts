import { RecapData } from "./types";

/**
 * Sample recaps for previewing the design states (`/recap?mock=full` or `?mock=empty`, development only).
 * Numbers and names match the design canvas so the UI can be compared side by side.
 */
export const MOCK_RECAP: RecapData = {
    year: 2026,
    channelName: "[ชื่อช่อง]",
    totalActivations: 12480,
    topWidget: { name: "Greeting Message", count: 3214 },
    widgetColors: {
        "first-word": "#3b82f6",
        "clip-shoutout": "#f97316",
        "drop-image": "#a855f7",
        "export-video": "#ef4444",
    },
    greeting: {
        count: 3214,
        topViewers: [
            { name: "mintchoco_th", count: 482 },
            { name: "kaowtom", count: 351 },
            { name: "nongpla99", count: 298 },
            { name: "bankzaa", count: 240 },
            { name: "jeab_jeab", count: 187 },
        ],
    },
    clipShoutout: {
        count: 86,
        topRaiders: [
            { name: "PloyPlays", count: 14 },
            { name: "TongGamer", count: 9 },
            { name: "NightOwlTH", count: 6 },
        ],
    },
    dropImage: { count: 1207 },
    exportVideo: { count: 142 },
    deadByDaylight: { killerCount: 318, perkCount: 245 },
    profile: { memberSince: "2025-03-14T09:00:00.000Z", widgetCount: 6, uploadedFileCount: 38, uploadedSizeMb: 42.6, audioDurationMs: 1_545_000 },
};

export const MOCK_EMPTY_RECAP: RecapData = {
    year: 2026,
    channelName: "[ชื่อช่อง]",
    totalActivations: 0,
    topWidget: null,
    widgetColors: {},
    greeting: null,
    clipShoutout: null,
    dropImage: null,
    exportVideo: null,
    deadByDaylight: null,
    profile: null,
};
