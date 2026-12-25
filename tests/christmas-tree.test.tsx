import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getOverlayOrnaments, getPublicTree, PublicTreeError, saveOrnament } from "@/features/christmas-tree/api/christmasTree.api";
import { ChristmasTreeOverlay } from "@/features/christmas-tree/components/ChristmasTreeOverlay";
import { DecorateTreePage } from "@/features/christmas-tree/components/DecorateTreePage";
import { PublicLinkField } from "@/features/christmas-tree/components/PublicLinkField";
import type { Ornament } from "@/features/christmas-tree/types";

vi.mock("@/features/christmas-tree/api/christmasTree.api", async (original) => ({
    ...(await original<object>()),
    getOverlayOrnaments: vi.fn(),
    getPublicTree: vi.fn(),
    saveOrnament: vi.fn(),
}));

const stream = vi.hoisted(() => ({ emit: (() => {}) as (event: MessageEvent) => void, open: () => {} }));
vi.mock("@/hooks/use-overlay-event-source", () => ({
    useOverlayEventSource: (_url: string, _name: string, onEvent: typeof stream.emit, options: { onOpen: () => void }) => {
        stream.emit = onEvent;
        stream.open = options.onOpen;
    },
}));

const ornament = (id: string, over: Partial<Ornament> = {}): Ornament => ({
    id, preset_key: "star", image_url: null, x: 0.5, y: 0.5, scale: 1, updated_at: "2026-12-22T00:00:00Z", ...over,
});
const shown = () => [...document.querySelectorAll("[data-ornament]")].map((element) => element.getAttribute("data-ornament"));
const send = (change: object) => act(() => stream.emit({ data: JSON.stringify(change) } as MessageEvent));

beforeEach(() => {
    localStorage.clear();
    // Radix's slider measures its thumb, which jsdom does not support
    vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
});

describe("overlay", () => {
    it("applies changes that arrive while the tree is still loading", async () => {
        let finish: (ornaments: Ornament[]) => void = () => {};
        vi.mocked(getOverlayOrnaments).mockReturnValue(new Promise((resolve) => { finish = resolve; }));
        render(<ChristmasTreeOverlay userId="u" overlayKey="k" />);
        act(() => stream.open());
        send({ type: "remove", id: "a" });
        send({ type: "upsert", ornament: ornament("c") });
        await act(async () => finish([ornament("a"), ornament("b")]));
        expect(shown()).toEqual(["b", "c"]);
        send({ type: "upsert", ornament: ornament("b", { x: 0.1 }) });
        expect(shown()).toEqual(["b", "c"]);
        expect(document.querySelector<HTMLElement>('[data-ornament="b"]')?.style.left).toBe("10%");
    });
});

describe("public page", () => {
    it("places a preset, then edits that same ornament", async () => {
        vi.mocked(getPublicTree).mockResolvedValue({ accepting: true, ornaments: [ornament("other")], mine: null });
        vi.mocked(saveOrnament).mockResolvedValue(ornament("mine", { preset_key: "bell" }));
        render(<DecorateTreePage publicKey="pub" />);

        const bell = await screen.findByRole("button", { name: "กระดิ่ง" });
        await waitFor(() => expect(bell).toBeEnabled());
        expect(screen.getByRole("button", { name: "แขวนบนต้นไม้" })).toBeDisabled();
        fireEvent.click(bell);
        fireEvent.keyDown(screen.getByRole("button", { name: /ของตกแต่งของคุณ/ }), { key: "ArrowLeft" });
        fireEvent.click(screen.getByRole("button", { name: "แขวนบนต้นไม้" }));

        await screen.findByRole("button", { name: "บันทึกการแก้ไข" });
        const [key, deviceId, placement, picture] = vi.mocked(saveOrnament).mock.calls[0];
        expect(key).toBe("pub");
        expect(deviceId).toBe(vi.mocked(getPublicTree).mock.calls[0][1]);
        expect(placement.x).toBeCloseTo(0.49);
        expect(picture.presetKey).toBe("bell");
        // The visitor's own ornament is the draggable one, not a second copy
        expect(shown()).toEqual(["other"]);
    });

    it("only shows the tree when decorating is closed", async () => {
        vi.mocked(getPublicTree).mockResolvedValue({ accepting: false, ornaments: [ornament("a")], mine: null });
        render(<DecorateTreePage publicKey="pub" />);
        await waitFor(() => expect(shown()).toEqual(["a"]));
        expect(screen.queryByRole("button", { name: "แขวนบนต้นไม้" })).toBeNull();
    });

    it("explains a link that no longer works", async () => {
        vi.mocked(getPublicTree).mockRejectedValue(new PublicTreeError(404, ""));
        render(<DecorateTreePage publicKey="pub" />);
        expect(await screen.findByText("ไม่พบต้นคริสต์มาสนี้")).toBeInTheDocument();
    });
});

describe("viewer link field", () => {
    it("shows the link in full and can close and reopen decorating", () => {
        const onAcceptingChange = vi.fn();
        const url = "https://example.test/tree/123456";
        const { rerender } = render(<PublicLinkField url={url} accepting onAcceptingChange={onAcceptingChange} />);
        expect(screen.getByLabelText("ลิงก์สำหรับผู้ชม")).toHaveValue(url);
        expect(screen.getByRole("link", { name: "เปิดหน้าตกแต่ง" })).toHaveAttribute("href", url);
        fireEvent.click(screen.getByRole("button", { name: "ปิดรับการตกแต่ง" }));
        rerender(<PublicLinkField url={url} accepting={false} onAcceptingChange={onAcceptingChange} />);
        fireEvent.click(screen.getByRole("button", { name: "เปิดรับการตกแต่ง" }));
        expect(onAcceptingChange.mock.calls).toEqual([[false], [true]]);
    });
});
