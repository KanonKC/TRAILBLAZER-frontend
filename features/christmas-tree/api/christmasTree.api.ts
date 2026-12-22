import { apiClient } from "@/lib/api-client";
import { buildEventUrl } from "@/lib/event-url";
import type { ChristmasTreeConfig, Ornament, Placement, PublicTree } from "../types";

const BASE = "/api/v1/christmas-tree";
const PUBLIC_BASE = "/api/v1/public/christmas-tree";

export const getChristmasTree = async (): Promise<ChristmasTreeConfig> =>
    (await apiClient.get<ChristmasTreeConfig>(BASE)).data;

export const createChristmasTree = async (): Promise<ChristmasTreeConfig> =>
    (await apiClient.post<ChristmasTreeConfig>(BASE, {})).data;

export const updateChristmasTree = async (data: { accepting: boolean }): Promise<ChristmasTreeConfig> =>
    (await apiClient.put<ChristmasTreeConfig>(BASE, data)).data;

export const refreshPublicKey = async (): Promise<ChristmasTreeConfig> =>
    (await apiClient.post<ChristmasTreeConfig>(`${BASE}/refresh-public-key`, {})).data;

/** Not the shared widget delete: this one also removes the pictures visitors uploaded. */
export const deleteChristmasTree = async (): Promise<void> => {
    await apiClient.delete(BASE);
};

export const removeOrnament = async (id: string): Promise<void> => {
    await apiClient.delete(`${BASE}/ornaments/${id}`);
};

export const getChristmasTreeEventUrl = (userId: string, key?: string) =>
    buildEventUrl("/api/v1/events/christmas-tree", userId, key);

export async function getOverlayOrnaments(userId: string, key?: string): Promise<Ornament[]> {
    const response = await fetch(buildOverlayPath(userId, key), { cache: "no-store" });
    if (!response.ok) throw new Error(`Overlay state failed: ${response.status}`);
    return ((await response.json()) as { ornaments: Ornament[] }).ornaments;
}

const buildOverlayPath = (userId: string, key = "") =>
    `/api/v1/overlay/christmas-tree/${encodeURIComponent(userId)}?key=${encodeURIComponent(key)}`;

export class PublicTreeError extends Error {
    constructor(readonly status: number, message: string) {
        super(message);
    }
}

// The public calls use fetch, not apiClient: visitors have no login, so there is no session to refresh.
async function publicRequest<T>(path: string, deviceId: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${PUBLIC_BASE}/${path}`, {
        cache: "no-store",
        credentials: "omit",
        ...init,
        headers: { "X-Device-Id": deviceId },
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) throw new PublicTreeError(response.status, body?.message ?? "");
    return body as T;
}

export const getPublicTree = (publicKey: string, deviceId: string): Promise<PublicTree> =>
    publicRequest(encodeURIComponent(publicKey), deviceId);

export function saveOrnament(
    publicKey: string,
    deviceId: string,
    placement: Placement,
    picture: { presetKey?: string; image?: Blob },
): Promise<Ornament> {
    const form = new FormData();
    form.set("x", String(placement.x));
    form.set("y", String(placement.y));
    form.set("scale", String(placement.scale));
    if (picture.presetKey) form.set("preset_key", picture.presetKey);
    if (picture.image) form.set("image", picture.image, "ornament");
    return publicRequest(`${encodeURIComponent(publicKey)}/ornament`, deviceId, { method: "PUT", body: form });
}
