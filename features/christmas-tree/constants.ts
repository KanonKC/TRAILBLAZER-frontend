export const WIDGET_SLUG = "christmas-tree";

/** Artwork lives in public/christmas-tree. Replacing a file there changes it everywhere, no code change needed. */
export const TREE_IMAGE = "/christmas-tree/tree.webp";
/** Width / height of the tree image. Ornament positions are fractions of this canvas. */
export const CANVAS_RATIO = 4 / 5;
/** Ornament size at scale 1, as a percentage of the canvas width. */
export const ORNAMENT_SIZE_PERCENT = 11;

/** Must stay within the range the backend accepts. */
export const MIN_SCALE = 0.5;
export const MAX_SCALE = 2.5;

export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
export const UPLOAD_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

/** `key` must match CHRISTMAS_PRESET_KEYS in the backend. */
export const PRESETS = [
    { key: "ball-red", label: "ลูกบอลแดง", image: "/christmas-tree/ornaments/ball-red.svg" },
    { key: "ball-gold", label: "ลูกบอลทอง", image: "/christmas-tree/ornaments/ball-gold.svg" },
    { key: "ball-blue", label: "ลูกบอลน้ำเงิน", image: "/christmas-tree/ornaments/ball-blue.svg" },
    { key: "star", label: "ดาว", image: "/christmas-tree/ornaments/star.svg" },
    { key: "candy-cane", label: "ไม้เท้าลูกกวาด", image: "/christmas-tree/ornaments/candy-cane.svg" },
    { key: "gift", label: "กล่องของขวัญ", image: "/christmas-tree/ornaments/gift.svg" },
    { key: "sock", label: "ถุงเท้า", image: "/christmas-tree/ornaments/sock.svg" },
    { key: "bell", label: "กระดิ่ง", image: "/christmas-tree/ornaments/bell.svg" },
    { key: "snowflake", label: "เกล็ดหิมะ", image: "/christmas-tree/ornaments/snowflake.svg" },
    { key: "gingerbread", label: "คุกกี้ขิง", image: "/christmas-tree/ornaments/gingerbread.svg" },
] as const;
