"use client";

import { RefreshCcw, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ornamentImage, ornamentLabel } from "../ornaments";
import type { Ornament } from "../types";
import { TreeCanvas } from "./TreeCanvas";

interface OrnamentManagerProps {
    ornaments: Ornament[];
    selectedId: string | null;
    onSelect: (id: string | null) => void;
    onRemove: (id: string) => void;
    onReload: () => void;
    isBusy: boolean;
}

/** Where the streamer sees everything on the tree and takes down what does not belong. */
export function OrnamentManager({ ornaments, selectedId, onSelect, onRemove, onReload, isBusy }: OrnamentManagerProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center justify-between gap-2">
                    ของบนต้นไม้ ({ornaments.length})
                    <Button variant="secondary" size="sm" onClick={onReload} disabled={isBusy}>
                        <RefreshCcw /> โหลดใหม่
                    </Button>
                </CardTitle>
                <CardDescription>เลือกของที่ไม่เหมาะสมแล้วกดลบ ของชิ้นนั้นจะหายไปจากสตรีมทันที</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 sm:grid-cols-2">
                <TreeCanvas ornaments={ornaments} highlightedId={selectedId} className="w-full rounded-lg bg-background" />
                {ornaments.length === 0 ? (
                    <p className="self-center text-center text-muted-foreground">ยังไม่มีใครมาตกแต่ง ส่งลิงก์ให้ผู้ชมได้เลย</p>
                ) : (
                    <ul className="flex max-h-96 flex-col gap-2 overflow-y-auto pr-1">
                        {/* Newest first: that is what the streamer has not looked at yet */}
                        {[...ornaments].reverse().map((ornament) => {
                            const isSelected = ornament.id === selectedId;
                            const image = ornamentImage(ornament);
                            return (
                                <li key={ornament.id} className={cn("flex items-center gap-2 rounded-lg border p-2", isSelected && "border-info bg-info/10")}>
                                    <button
                                        type="button"
                                        aria-pressed={isSelected}
                                        onClick={() => onSelect(isSelected ? null : ornament.id)}
                                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left text-sm"
                                    >
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        {image && <img src={image} alt="" loading="lazy" className="size-10 shrink-0 object-contain" />}
                                        <span className="truncate">{ornamentLabel(ornament)}</span>
                                    </button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label={`ลบ${ornamentLabel(ornament)}`}
                                        disabled={isBusy}
                                        onClick={() => onRemove(ornament.id)}
                                        className="text-destructive"
                                    >
                                        <Trash />
                                    </Button>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </CardContent>
        </Card>
    );
}
