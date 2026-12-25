"use client"

import { MonitorPlay, Palette } from "lucide-react";
import SubLabel from "@/components/SubLabel";
import { DeleteWidgetButton } from "@/components/button/DeleteWidgetButton";
import { SaveWidgetButton } from "@/components/button/SaveWidgetButton";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { OBSSetupHelp } from "@/components/widget/OBSSetupHelp";
import { SmartOverlayUrlInput } from "@/components/widget/SmartOverlayUrlInput";
import { WidgetEnableStepContent, WidgetOverlayStepContent, WidgetSettingsStepContent } from "@/components/widget/WidgetSetupStepContent";
import { WidgetStepper } from "@/components/widget/WidgetStepper/WidgetStepper";
import WidgetStepperItems from "@/components/widget/WidgetStepper/WidgetStepperItems/WidgetStepperItems";
import { WidgetConfigLayout } from "@/components/widget/layout/WidgetConfigLayout";
import { WIDGET_OVERVIEWS } from "@/constants/widgetOverviews";
import WidgetOverviewCard from "@/components/widget/widget-tab-card/WidgetOverviewCard";
import WidgetQuickStartCard from "@/components/widget/widget-tab-card/WidgetQuickStartCard";
import WidgetSettingsCard from "@/components/widget/widget-tab-card/WidgetSettingsCard/WidgetSettingsCard";
import WidgetSettingsCardContent from "@/components/widget/widget-tab-card/WidgetSettingsCard/WidgetSettingsCardContent";
import WidgetSettingsCardFooter from "@/components/widget/widget-tab-card/WidgetSettingsCard/WidgetSettingsCardFooter";
import { cn } from "@/lib/utils";
import { WidgetTypeMeta } from "@/services/widget.service";
import { COUNTDOWN_FONTS, CountdownFontFamily, fontStyle } from "../fonts";
import { useNewYearCountdown, WIDGET_SLUG } from "../hooks/useNewYearCountdown";
import { NewYearCountdownConfig } from "../types";
import { CountdownDisplay } from "./CountdownDisplay";
import { FitToFrame } from "./FitToFrame";
import { ColorField, EffectSection, NumberSlider, PaintInput, TextInput } from "./StyleControls";

export function NewYearCountdownWidget({ initialConfig, widgetType }: {
    initialConfig: NewYearCountdownConfig | null;
    widgetType: WidgetTypeMeta;
}) {
    const countdown = useNewYearCountdown(initialConfig);
    const { config, style, updateStyle, updateText, isSaving } = countdown;

    if (countdown.isUserLoading) {
        return (
            <div className="container mx-auto py-10">
                <Skeleton className="mx-auto h-[300px] w-full max-w-2xl rounded-xl" />
            </div>
        );
    }

    return (
        <WidgetConfigLayout widgetType={widgetType}>
            {({ triggerRefresh }) => (
                <Tabs value={countdown.activeTab} onValueChange={countdown.setActiveTab} className="w-full">
                    <TabsList className={cn("mb-4 grid w-full", config ? "grid-cols-3" : "grid-cols-1")}>
                        <TabsTrigger value="overview" className="cursor-pointer">ภาพรวม</TabsTrigger>
                        {config && (
                            <>
                                <TabsTrigger value="quick-start" className="cursor-pointer">เริ่มต้นใช้งาน</TabsTrigger>
                                <TabsTrigger value="settings" className="cursor-pointer">ตั้งค่า</TabsTrigger>
                            </>
                        )}
                    </TabsList>

                    <TabsContent value="overview">
                        <WidgetOverviewCard
                            showLoginButton={!countdown.user}
                            showEnableButton={!!countdown.user && !config}
                            onClickEnable={async () => {
                                await countdown.handleEnable();
                                triggerRefresh();
                            }}
                            isLoading={isSaving}
                        >
                            <p className="text-base leading-relaxed text-foreground">
                                {WIDGET_OVERVIEWS["new-year-countdown"]}
                            </p>
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="rounded-xl border bg-card p-4">
                                    <div className="mb-3 w-fit rounded-lg bg-violet/10 p-2 text-violet"><Palette className="h-5 w-5" /></div>
                                    <h3 className="mb-1 font-semibold">แต่งได้ตามสไตล์ช่อง</h3>
                                    <p className="text-sm text-muted-foreground">เลือกฟอนต์ สีเดียวหรือไล่สี ขอบตัวอักษร แสงเรือง เงา และพื้นหลัง</p>
                                </div>
                                <div className="rounded-xl border bg-card p-4">
                                    <div className="mb-3 w-fit rounded-lg bg-teal/10 p-2 text-teal"><MonitorPlay className="h-5 w-5" /></div>
                                    <h3 className="mb-1 font-semibold">อัปเดตบน OBS ทันที</h3>
                                    <p className="text-sm text-muted-foreground">กดบันทึกแล้วหน้าจอสตรีมเปลี่ยนตาม ไม่ต้องรีเฟรช Browser Source</p>
                                </div>
                            </div>
                        </WidgetOverviewCard>
                    </TabsContent>

                    {config && (
                        <TabsContent value="quick-start">
                            <WidgetQuickStartCard>
                                <WidgetStepper>
                                    <WidgetStepperItems
                                        items={[
                                            {
                                                step: 1,
                                                title: "เปิดใช้งานวิดเจ็ต",
                                                description: <WidgetEnableStepContent description="ตัวนับถอยหลังจะแสดงบนสตรีมเฉพาะตอนที่วิดเจ็ตเปิดอยู่" />,
                                            },
                                            {
                                                step: 2,
                                                title: "นำโอเวอร์เลย์ไปใส่ใน OBS",
                                                description: (
                                                    <WidgetOverlayStepContent
                                                        description="นำ URL นี้ไปใส่ใน Browser Source ของ OBS แนะนำกว้าง 800 สูง 300 ใส่แล้วตัวเลขจะเริ่มเดินทันที"
                                                        url={countdown.overlayUrl}
                                                        slug={WIDGET_SLUG}
                                                        onSuccess={countdown.setConfig}
                                                        obsType="text"
                                                    />
                                                ),
                                            },
                                            {
                                                step: 3,
                                                title: "แต่งให้เข้ากับช่อง",
                                                description: (
                                                    <WidgetSettingsStepContent
                                                        description="เลือกฟอนต์ สี และพื้นหลัง แล้วใส่ข้อความที่จะแสดงตอนเที่ยงคืนได้ในแท็บตั้งค่า กดบันทึกแล้วหน้าจอใน OBS จะเปลี่ยนตามทันที"
                                                        onOpenSettings={() => countdown.setActiveTab("settings")}
                                                    />
                                                ),
                                            },
                                        ]}
                                    />
                                </WidgetStepper>
                            </WidgetQuickStartCard>
                        </TabsContent>
                    )}

                    {config && style && (
                        <TabsContent value="settings">
                            {/* Outside the card, whose overflow clipping would stop it from sticking */}
                            <div className="sticky top-14 z-10 mb-4 space-y-2 rounded-xl border bg-card p-4">
                                <div className="flex items-center justify-between">
                                    <Label>ตัวอย่าง</Label>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        aria-pressed={countdown.isPreviewingEnd}
                                        onClick={() => countdown.setIsPreviewingEnd(!countdown.isPreviewingEnd)}
                                    >
                                        {countdown.isPreviewingEnd ? "กลับไปดูตอนนับถอยหลัง" : "ดูตอนครบเวลา"}
                                    </Button>
                                </div>
                                {/* Mid grey squares, so light and dark text can both be judged without a background */}
                                <div
                                    className="h-44 overflow-hidden rounded-lg border p-6"
                                    style={{ background: "repeating-conic-gradient(#3f4654 0 25%, #2b313d 0 50%) 0 0 / 24px 24px" }}
                                >
                                    {countdown.secondsLeft !== null && (
                                        <FitToFrame>
                                            <CountdownDisplay
                                                style={style}
                                                secondsLeft={countdown.isPreviewingEnd ? 0 : countdown.secondsLeft}
                                                finishedMessage={countdown.finishedMessage.trim() || null}
                                            />
                                        </FitToFrame>
                                    )}
                                </div>
                            </div>
                            <WidgetSettingsCard
                                widgetId={config.widget.id}
                                isEnabled={countdown.isEnabled}
                                cost={config.widget.widget_type?.cost}
                                onStatusChange={countdown.handleStatusChange}
                                onSuccess={triggerRefresh}
                            >
                                <WidgetSettingsCardContent>
                                    <div className="space-y-2">
                                        <SmartOverlayUrlInput url={countdown.overlayUrl} slug={WIDGET_SLUG} onSuccess={countdown.setConfig} />
                                        <OBSSetupHelp type="text" />
                                    </div>

                                    <div className="space-y-5">
                                        <div className="space-y-2">
                                            <Label htmlFor="countdown-font">ฟอนต์</Label>
                                            <Select value={style.font_family} onValueChange={(family) => updateText({ font_family: family as CountdownFontFamily })}>
                                                <SelectTrigger id="countdown-font" className="w-full"><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    {COUNTDOWN_FONTS.map((family) => (
                                                        <SelectItem key={family} value={family}>
                                                            <span style={fontStyle(family)}>{family} 0123</span>
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <NumberSlider label="ขนาดตัวอักษร" value={style.font_size} min={24} max={240} onChange={(font_size) => updateText({ font_size })} />
                                        <PaintInput label="สีตัวอักษร" value={style.fill} onChange={(fill) => updateText({ fill })} />
                                    </div>

                                    <div className="space-y-4">
                                        <EffectSection
                                            title="Stroke"
                                            description="เส้นขอบรอบตัวอักษร"
                                            enabled={style.stroke.enabled}
                                            onEnabledChange={(enabled) => updateStyle("stroke", { enabled })}
                                        >
                                            <ColorField label="สี Stroke" value={style.stroke.color} onChange={(color) => updateStyle("stroke", { color })} />
                                            <NumberSlider label="ความหนา" value={style.stroke.width} min={1} max={20} onChange={(width) => updateStyle("stroke", { width })} />
                                        </EffectSection>

                                        <EffectSection
                                            title="Glow"
                                            description="แสงเรืองรอบตัวอักษร"
                                            enabled={style.glow.enabled}
                                            onEnabledChange={(enabled) => updateStyle("glow", { enabled })}
                                        >
                                            <ColorField label="สี Glow" value={style.glow.color} onChange={(color) => updateStyle("glow", { color })} />
                                            <NumberSlider label="ความฟุ้ง" value={style.glow.size} min={1} max={60} onChange={(size) => updateStyle("glow", { size })} />
                                        </EffectSection>

                                        <EffectSection
                                            title="Shadow"
                                            description="เงาของตัวอักษร"
                                            enabled={style.shadow.enabled}
                                            onEnabledChange={(enabled) => updateStyle("shadow", { enabled })}
                                        >
                                            <ColorField label="สี Shadow" value={style.shadow.color} onChange={(color) => updateStyle("shadow", { color })} />
                                            <NumberSlider label="ความเบลอ" value={style.shadow.blur} min={0} max={60} onChange={(blur) => updateStyle("shadow", { blur })} />
                                            <NumberSlider label="เลื่อนแนวนอน" value={style.shadow.offset_x} min={-50} max={50} onChange={(offset_x) => updateStyle("shadow", { offset_x })} />
                                            <NumberSlider label="เลื่อนแนวตั้ง" value={style.shadow.offset_y} min={-50} max={50} onChange={(offset_y) => updateStyle("shadow", { offset_y })} />
                                        </EffectSection>

                                        <EffectSection
                                            title="Background"
                                            description="กล่องพื้นหลังพร้อมเส้นขอบและมุมโค้ง"
                                            enabled={style.background.enabled}
                                            onEnabledChange={(enabled) => updateStyle("background", { enabled })}
                                        >
                                            <PaintInput label="สีพื้นหลัง" value={style.background.fill} onChange={(fill) => updateStyle("background", { fill })} />
                                            <NumberSlider label="ความทึบ" unit="%" value={style.background.opacity} min={0} max={100} onChange={(opacity) => updateStyle("background", { opacity })} />
                                            <NumberSlider label="ความหนาเส้นขอบ" value={style.background.border_width} min={0} max={20} onChange={(border_width) => updateStyle("background", { border_width })} />
                                            {style.background.border_width > 0 && (
                                                <ColorField label="สีเส้นขอบ" value={style.background.border_color} onChange={(border_color) => updateStyle("background", { border_color })} />
                                            )}
                                            <NumberSlider label="ความโค้งของมุม" value={style.background.border_radius} min={0} max={200} onChange={(border_radius) => updateStyle("background", { border_radius })} />
                                        </EffectSection>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="countdown-finished">ข้อความเมื่อครบเวลา</Label>
                                        <SubLabel>แสดงแทนตัวเลขหลังเที่ยงคืน ถ้าเว้นว่างไว้ ตัวเลขจะค้างที่ 00</SubLabel>
                                        <TextInput
                                            id="countdown-finished"
                                            value={countdown.finishedMessage}
                                            maxLength={60}
                                            placeholder="เช่น สวัสดีปีใหม่ 2027"
                                            onChange={countdown.setFinishedMessage}
                                        />
                                    </div>
                                </WidgetSettingsCardContent>
                                <WidgetSettingsCardFooter>
                                    <DeleteWidgetButton onDelete={async () => {
                                            await countdown.handleDelete();
                                            triggerRefresh();
                                        }} isLoading={isSaving} />
                                    <SaveWidgetButton onSave={countdown.handleSave} isLoading={isSaving} />
                                </WidgetSettingsCardFooter>
                            </WidgetSettingsCard>
                        </TabsContent>
                    )}
                </Tabs>
            )}
        </WidgetConfigLayout>
    );
}
