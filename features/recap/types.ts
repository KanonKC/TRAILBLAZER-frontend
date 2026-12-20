export interface RecapPerson {
    name: string;
    count: number;
    avatarUrl?: string;
}

export interface RecapData {
    year: number;
    channelName: string;
    channelAvatarUrl?: string;
    /** Total number of times any widget ran for the channel during the year. */
    totalActivations: number;
    topWidget: { name: string; count: number } | null;
    /** Each widget's own theme color, keyed by widget slug (e.g. "first-word"). */
    widgetColors: Record<string, string>;
    greeting: { count: number; topViewers: RecapPerson[] } | null;
    clipShoutout: { count: number; topRaiders: RecapPerson[] } | null;
    dropImage: { count: number } | null;
    exportVideo: { count: number } | null;
    deadByDaylight: { killerCount: number | null; perkCount: number | null } | null;
}

export type RecapSlideId =
    | "opening"
    | "greeting"
    | "greeting-rank"
    | "clip"
    | "clip-rank"
    | "drop"
    | "export"
    | "dbd"
    | "closing"
    | "empty";

export type RecapSlidePhase = "enter" | "exit";

export interface RecapSlide {
    id: RecapSlideId;
    /** How long this slide's exit transition runs before the next slide mounts. */
    exitDurationMs: number;
}
