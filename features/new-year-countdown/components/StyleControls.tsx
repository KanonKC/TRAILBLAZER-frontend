"use client"

import { ReactNode, useId } from "react";
import { Plus, X } from "lucide-react";
import SubLabel from "@/components/SubLabel";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MAX_GRADIENT_SHADES, paintToCss, withPaintType } from "../countdown";
import { Paint } from "../types";

function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (color: string) => void }) {
    return (
        <label className="flex w-fit cursor-pointer items-center gap-2 rounded-md border bg-secondary py-1 pl-1 pr-3 focus-within:ring-2 focus-within:ring-ring">
            <input
                type="color"
                aria-label={label}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent p-0 outline-none"
            />
            <span className="font-mono text-sm uppercase">{value}</span>
        </label>
    );
}

/** A colour picker with its name shown above it. */
export function ColorField(props: { label: string; value: string; onChange: (color: string) => void }) {
    return (
        <div className="space-y-2">
            <Label asChild><span>{props.label}</span></Label>
            <ColorInput {...props} />
        </div>
    );
}

interface NumberSliderProps {
    label: string;
    value: number;
    min: number;
    max: number;
    unit?: string;
    onChange: (value: number) => void;
}

export function NumberSlider({ label, value, min, max, unit = "px", onChange }: NumberSliderProps) {
    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <Label>{label}</Label>
                <span className="text-sm tabular-nums text-muted-foreground">{value}{unit}</span>
            </div>
            <Slider aria-label={label} value={[value]} min={min} max={max} onValueChange={([next]) => onChange(next)} />
        </div>
    );
}

/** Solid or gradient, with up to three shades for a gradient. */
export function PaintInput({ label, value, onChange }: { label: string; value: Paint; onChange: (paint: Paint) => void }) {
    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
                <Label>{label}</Label>
                <Tabs value={value.type} onValueChange={(type) => onChange(withPaintType(value, type as Paint["type"]))}>
                    <TabsList>
                        <TabsTrigger value="solid" className="cursor-pointer">สีเดียว</TabsTrigger>
                        <TabsTrigger value="gradient" className="cursor-pointer">ไล่สี</TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>
            {value.type === "solid" ? (
                <ColorInput label={label} value={value.color} onChange={(color) => onChange({ type: "solid", color })} />
            ) : (
                <GradientInput label={label} value={value} onChange={onChange} />
            )}
        </div>
    );
}

function GradientInput({ label, value, onChange }: {
    label: string;
    value: Extract<Paint, { type: "gradient" }>;
    onChange: (paint: Paint) => void;
}) {
    const { colors } = value;
    return (
        <div className="space-y-3">
            <div className="h-6 rounded-md border" style={{ backgroundImage: paintToCss({ ...value, angle: 90 }) }} />
            <div className="flex flex-wrap items-center gap-2">
                {colors.map((color, index) => (
                    <div key={index} className="flex items-center">
                        <ColorInput
                            label={`${label} เฉดที่ ${index + 1}`}
                            value={color}
                            onChange={(next) => onChange({ ...value, colors: colors.map((old, i) => (i === index ? next : old)) })}
                        />
                        {colors.length > 2 && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                aria-label={`ลบเฉดที่ ${index + 1}`}
                                onClick={() => onChange({ ...value, colors: colors.filter((_, i) => i !== index) })}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        )}
                    </div>
                ))}
                {colors.length < MAX_GRADIENT_SHADES && (
                    <Button type="button" variant="outline" size="sm" onClick={() => onChange({ ...value, colors: [...colors, "#ffffff"] })}>
                        <Plus className="h-4 w-4" />
                        เพิ่มเฉดสี
                    </Button>
                )}
            </div>
            <NumberSlider label="ทิศทางการไล่สี" value={value.angle} min={0} max={360} unit="°" onChange={(angle) => onChange({ ...value, angle })} />
        </div>
    );
}

/** A settings block with a switch. Its controls appear only while it is on. */
export function EffectSection({ title, description, enabled, onEnabledChange, children }: {
    title: string;
    description: string;
    enabled: boolean;
    onEnabledChange: (enabled: boolean) => void;
    children: ReactNode;
}) {
    const id = useId();
    return (
        <div className="rounded-lg border bg-card p-4">
            <div className="flex items-center justify-between gap-4">
                <div className="space-y-1">
                    <Label htmlFor={id}>{title}</Label>
                    <SubLabel>{description}</SubLabel>
                </div>
                <Switch id={id} checked={enabled} onCheckedChange={onEnabledChange} />
            </div>
            {enabled && <div className="mt-4 space-y-5 border-t pt-4">{children}</div>}
        </div>
    );
}

export function TextInput({ id, value, maxLength, placeholder, onChange }: {
    id: string;
    value: string;
    maxLength: number;
    placeholder: string;
    onChange: (value: string) => void;
}) {
    return (
        <InputGroup>
            <InputGroupInput id={id} value={value} maxLength={maxLength} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
            <InputGroupAddon align="inline-end">{value.length}/{maxLength}</InputGroupAddon>
        </InputGroup>
    );
}
