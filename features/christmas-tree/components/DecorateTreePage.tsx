"use client";

import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import { ImagePlus, Loader2, TreePine } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { CANVAS_RATIO, MAX_SCALE, MIN_SCALE, PRESETS, UPLOAD_TYPES } from "../constants";
import { useDecorateTree } from "../hooks/useDecorateTree";
import { placementStyle, TreeCanvas } from "./TreeCanvas";

const NUDGE = 0.01;
const ARROWS: Record<string, [number, number]> = {
    ArrowLeft: [-NUDGE, 0],
    ArrowRight: [NUDGE, 0],
    ArrowUp: [0, -NUDGE],
    ArrowDown: [0, NUDGE],
};
const tile = "flex aspect-square cursor-pointer items-center justify-center rounded-lg border bg-card p-2 transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-info disabled:cursor-not-allowed disabled:opacity-50";

function Message({ title, detail, onRetry }: { title: string; detail: string; onRetry?: () => void }) {
    return (
        <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 px-4 text-center">
            <TreePine className="size-10 text-muted-foreground" aria-hidden="true" />
            <h1 className="text-xl font-semibold">{title}</h1>
            <p className="text-muted-foreground">{detail}</p>
            {onRetry && <Button variant="secondary" onClick={onRetry}>ลองใหม่</Button>}
        </div>
    );
}

export function DecorateTreePage({ publicKey }: { publicKey: string }) {
    const tree = useDecorateTree(publicKey);
    const { draft, accepting, isSaving, isPreparing } = tree;
    const canvasRef = useRef<HTMLDivElement>(null);
    const fileRef = useRef<HTMLInputElement>(null);
    // Distance from the pointer to the ornament's centre, so it does not jump when grabbed by its edge
    const grab = useRef<{ dx: number; dy: number } | null>(null);
    const editable = accepting && !isSaving;

    if (tree.status === "not-found") {
        return <Message title="ไม่พบต้นคริสต์มาสนี้" detail="ลิงก์อาจถูกเปลี่ยน หรือสตรีมเมอร์ปิดต้นไม้อยู่ ลองขอลิงก์ใหม่จากสตรีมเมอร์" />;
    }
    if (tree.status === "error") {
        return <Message title="โหลดต้นไม้ไม่สำเร็จ" detail="ตรวจอินเทอร์เน็ตแล้วลองใหม่อีกครั้ง" onRetry={tree.reload} />;
    }

    const pointAt = (event: PointerEvent) => {
        const box = canvasRef.current!.getBoundingClientRect();
        return { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height };
    };

    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
        if (!draft || !editable || event.button !== 0) return;
        const point = pointAt(event);
        const onOrnament = (event.target as HTMLElement).closest("[data-draft]");
        grab.current = onOrnament ? { dx: draft.x - point.x, dy: draft.y - point.y } : { dx: 0, dy: 0 };
        event.currentTarget.setPointerCapture(event.pointerId);
        if (!onOrnament) tree.moveTo(point.x, point.y);
    };
    const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
        if (!grab.current) return;
        const point = pointAt(event);
        tree.moveTo(point.x + grab.current.dx, point.y + grab.current.dy);
    };
    const endDrag = () => { grab.current = null; };

    const handleKeyDown = (event: KeyboardEvent) => {
        const step = ARROWS[event.key];
        if (!step || !draft || !editable) return;
        event.preventDefault();
        tree.moveTo(draft.x + step[0], draft.y + step[1]);
    };

    return (
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-4 md:py-8">
            <header className="flex flex-col gap-1">
                <BrandLogo />
                <h1 className="text-2xl font-bold md:text-3xl">มาช่วยกันแต่งต้นคริสต์มาส</h1>
                <p className="text-muted-foreground">
                    {accepting ? "เลือกของหนึ่งชิ้น แล้วลากไปวางตรงไหนก็ได้" : "ตอนนี้สตรีมเมอร์ปิดรับการตกแต่ง แต่ยังดูต้นไม้ได้"}
                </p>
            </header>

            <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_320px] md:items-start">
                {tree.status === "loading" ? (
                    <Skeleton className="mx-auto w-full rounded-xl" style={{ aspectRatio: CANVAS_RATIO, maxWidth: `${CANVAS_RATIO * 75}vh` }} />
                ) : (
                    <TreeCanvas
                        ref={canvasRef}
                        ornaments={tree.others}
                        className={cn("mx-auto w-full rounded-xl bg-card", draft && editable && "cursor-crosshair")}
                        style={{ maxWidth: `${CANVAS_RATIO * 75}vh` }}
                        onPointerDown={handlePointerDown}
                        onPointerMove={handlePointerMove}
                        onPointerUp={endDrag}
                        onPointerCancel={endDrag}
                    >
                        {draft && (
                            <div
                                data-draft
                                role="button"
                                tabIndex={editable ? 0 : -1}
                                aria-label="ของตกแต่งของคุณ ใช้ปุ่มลูกศรเพื่อขยับ"
                                onKeyDown={handleKeyDown}
                                className={cn(
                                    "absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-lg outline-2 outline-offset-2 outline-dashed outline-info focus-visible:outline-solid",
                                    // Only the ornament blocks touch scrolling, so the page still scrolls over the tree
                                    editable ? "cursor-grab touch-none active:cursor-grabbing" : "outline-none",
                                )}
                                style={placementStyle(draft)}
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={draft.imageUrl} alt="" draggable={false} className="pointer-events-none size-full object-contain drop-shadow-md" />
                            </div>
                        )}
                    </TreeCanvas>
                )}

                {accepting && (
                    <section className="flex flex-col gap-5" aria-label="เลือกของตกแต่ง">
                        <div className="space-y-2">
                            <Label>เลือกของตกแต่ง</Label>
                            <div className="grid grid-cols-5 gap-2 md:grid-cols-4">
                                {PRESETS.map(({ key, label, image }) => (
                                    <button
                                        key={key}
                                        type="button"
                                        title={label}
                                        aria-label={label}
                                        aria-pressed={draft?.presetKey === key}
                                        disabled={tree.status !== "ready" || isSaving}
                                        onClick={() => tree.choosePreset(key, image)}
                                        className={cn(tile, draft?.presetKey === key && "border-info bg-info/10")}
                                    >
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={image} alt="" draggable={false} className="size-full object-contain" />
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <input
                                ref={fileRef}
                                type="file"
                                accept={UPLOAD_TYPES.join(",")}
                                className="hidden"
                                onChange={(event) => {
                                    const file = event.target.files?.[0];
                                    event.target.value = "";
                                    if (file) void tree.chooseFile(file);
                                }}
                            />
                            <Button
                                type="button"
                                variant="secondary"
                                className="w-full"
                                disabled={tree.status !== "ready" || isSaving || isPreparing}
                                onClick={() => fileRef.current?.click()}
                            >
                                {isPreparing ? <Loader2 className="animate-spin" /> : <ImagePlus />}
                                ใช้รูปของตัวเอง
                            </Button>
                            <p className="text-sm text-muted-foreground">PNG, JPEG, WebP หรือ GIF ทุกคนที่ดูสตรีมจะเห็นรูปนี้</p>
                        </div>

                        {draft && (
                            <div className="space-y-3">
                                <Label id="ornament-size">ขนาด</Label>
                                <Slider
                                    aria-labelledby="ornament-size"
                                    value={[draft.scale]}
                                    min={MIN_SCALE}
                                    max={MAX_SCALE}
                                    step={0.1}
                                    disabled={isSaving}
                                    onValueChange={([value]) => tree.setScale(value)}
                                />
                            </div>
                        )}

                        <div className="space-y-2">
                            <Button className="w-full" size="lg" disabled={!draft || !tree.isDirty || isSaving} onClick={tree.save}>
                                {isSaving && <Loader2 className="animate-spin" />}
                                {tree.mine ? "บันทึกการแก้ไข" : "แขวนบนต้นไม้"}
                            </Button>
                            <p className="text-sm text-muted-foreground">
                                วางได้เครื่องละ 1 ชิ้น และกลับมาเปลี่ยนได้เรื่อย ๆ
                            </p>
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}
