const STORAGE_KEY = "trailblazer:christmas-tree:device-id";
let fallbackId: string | null = null;

/** Random id kept in this browser. It is what limits each device to one ornament. */
export function getDeviceId(): string {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) return saved;
        const created = crypto.randomUUID();
        localStorage.setItem(STORAGE_KEY, created);
        return created;
    } catch {
        // Storage is blocked: the id lasts until the page is closed
        fallbackId ??= crypto.randomUUID();
        return fallbackId;
    }
}
