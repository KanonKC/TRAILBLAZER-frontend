"use client";

import { ImagePlus, Sparkles } from "lucide-react";
import { DeleteWidgetButton } from "@/components/button/DeleteWidgetButton";
import SubLabel from "@/components/SubLabel";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WidgetConfigLayout } from "@/components/widget/layout/WidgetConfigLayout";
import { SmartOverlayUrlInput } from "@/components/widget/SmartOverlayUrlInput";
import { WidgetEnableStepContent, WidgetOverlayStepContent } from "@/components/widget/WidgetSetupStepContent";
import { WidgetStepper } from "@/components/widget/WidgetStepper/WidgetStepper";
import WidgetStepperItems from "@/components/widget/WidgetStepper/WidgetStepperItems/WidgetStepperItems";
import { WIDGET_OVERVIEWS } from "@/constants/widgetOverviews";
import WidgetOverviewCard from "@/components/widget/widget-tab-card/WidgetOverviewCard";
import WidgetQuickStartCard from "@/components/widget/widget-tab-card/WidgetQuickStartCard";
import WidgetSettingsCard from "@/components/widget/widget-tab-card/WidgetSettingsCard/WidgetSettingsCard";
import WidgetSettingsCardContent from "@/components/widget/widget-tab-card/WidgetSettingsCard/WidgetSettingsCardContent";
import WidgetSettingsCardFooter from "@/components/widget/widget-tab-card/WidgetSettingsCard/WidgetSettingsCardFooter";
import { cn } from "@/lib/utils";
import type { WidgetTypeMeta } from "@/services/widget.service";
import { WIDGET_SLUG } from "../constants";
import { useChristmasTree } from "../hooks/useChristmasTree";
import type { ChristmasTreeConfig } from "../types";
import { OrnamentManager } from "./OrnamentManager";
import { PublicLinkField } from "./PublicLinkField";

export function ChristmasTreeWidget({ initialConfig, widgetType }: { initialConfig: ChristmasTreeConfig | null; widgetType: WidgetTypeMeta }) {
    const tree = useChristmasTree(initialConfig);
    const { config, isSaving } = tree;

    if (tree.isUserLoading) {
        return (
            <div className="container mx-auto py-10">
                <Skeleton className="mx-auto h-[300px] w-full max-w-2xl rounded-xl" />
            </div>
        );
    }

    const publicLink = (
        <PublicLinkField
            url={tree.publicUrl}
            accepting={config?.accepting ?? true}
            onAcceptingChange={tree.handleAcceptingChange}
            disabled={isSaving}
        />
    );

    return (
        <WidgetConfigLayout widgetType={widgetType}>
            {({ triggerRefresh }) => (
                <Tabs value={tree.activeTab} onValueChange={tree.setActiveTab} className="w-full">
                    <TabsList className={cn("mb-4 grid w-full", config ? "grid-cols-4" : "grid-cols-1")}>
                        <TabsTrigger value="overview" className="cursor-pointer">ภาพรวม</TabsTrigger>
                        {config && (
                            <>
                                <TabsTrigger value="quick-start" className="cursor-pointer">เริ่มต้น</TabsTrigger>
                                <TabsTrigger value="settings" className="cursor-pointer">ตั้งค่า</TabsTrigger>
                                <TabsTrigger value="tree" className="cursor-pointer">ต้นไม้</TabsTrigger>
                            </>
                        )}
                    </TabsList>

                    <TabsContent value="overview">
                        <WidgetOverviewCard
                            showLoginButton={!tree.user}
                            showEnableButton={!!tree.user && !config}
                            onClickEnable={async () => {
                                await tree.handleEnable();
                                triggerRefresh();
                            }}
                            isLoading={isSaving}
                        >
                            <p className="text-base leading-relaxed text-foreground">
                                {WIDGET_OVERVIEWS["christmas-tree"]}
                            </p>
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="rounded-xl border bg-card p-4">
                                    <div className="mb-3 w-fit rounded-lg bg-supernova/10 p-2 text-supernova"><Sparkles className="size-5" /></div>
                                    <h3 className="mb-1 font-semibold">ขึ้นสตรีมทันที</h3>
                                    <p className="text-sm text-muted-foreground">ของที่ผู้ชมแขวนหรือขยับจะเปลี่ยนบนโอเวอร์เลย์ให้เห็นสด ๆ</p>
                                </div>
                                <div className="rounded-xl border bg-card p-4">
                                    <div className="mb-3 w-fit rounded-lg bg-teal/10 p-2 text-teal"><ImagePlus className="size-5" /></div>
                                    <h3 className="mb-1 font-semibold">ใช้รูปของตัวเองได้</h3>
                                    <p className="text-sm text-muted-foreground">รูปที่อัปโหลดผ่านการตรวจเนื้อหาก่อน และคุณลบชิ้นไหนออกก็ได้</p>
                                </div>
                            </div>
                        </WidgetOverviewCard>
                    </TabsContent>

                    {config && (
                        <>
                            <TabsContent value="quick-start">
                                <WidgetQuickStartCard>
                                    <WidgetStepper>
                                        <WidgetStepperItems
                                            items={[
                                                {
                                                    step: 1,
                                                    title: "เปิดใช้งานวิดเจ็ต",
                                                    description: <WidgetEnableStepContent description="ต้นไม้และลิงก์สำหรับผู้ชมจะใช้ได้เฉพาะตอนที่วิดเจ็ตเปิดอยู่" />,
                                                },
                                                {
                                                    step: 2,
                                                    title: "นำโอเวอร์เลย์ไปใส่ใน OBS",
                                                    description: (
                                                        <WidgetOverlayStepContent
                                                            description="นำ URL นี้ไปใส่ใน Browser Source ต้นไม้จะขยายเต็มพื้นที่ที่ตั้งไว้ แนะนำกว้าง 800 สูง 1000"
                                                            url={tree.overlayUrl}
                                                            slug={WIDGET_SLUG}
                                                            onSuccess={tree.setConfig}
                                                            obsType="image"
                                                        />
                                                    ),
                                                },
                                                {
                                                    step: 3,
                                                    title: "แจกลิงก์ให้ผู้ชม",
                                                    description: (
                                                        <div className="space-y-3">
                                                            <p className="text-sm text-muted-foreground">ใครมีลิงก์นี้ก็ตกแต่งได้ เครื่องละ 1 ชิ้น วางในแชทหรือทำเป็นคำสั่งบอทก็ได้</p>
                                                            {publicLink}
                                                        </div>
                                                    ),
                                                },
                                            ]}
                                        />
                                    </WidgetStepper>
                                </WidgetQuickStartCard>
                            </TabsContent>

                            <TabsContent value="tree">
                                <OrnamentManager
                                    ornaments={config.ornaments}
                                    selectedId={tree.selectedId}
                                    onSelect={tree.setSelectedId}
                                    onRemove={tree.handleRemoveOrnament}
                                    onReload={tree.handleReload}
                                    isBusy={isSaving}
                                />
                            </TabsContent>

                            <TabsContent value="settings">
                                <WidgetSettingsCard
                                    widgetId={config.widget.id}
                                    isEnabled={tree.isEnabled}
                                    cost={config.widget.widget_type?.cost}
                                    onStatusChange={tree.handleStatusChange}
                                    onSuccess={triggerRefresh}
                                >
                                    <WidgetSettingsCardContent>
                                        <div className="space-y-6">
                                            <div className="space-y-2">
                                                <Label>ลิงก์สำหรับผู้ชม</Label>
                                                <SubLabel>แจกลิงก์นี้ให้คนที่อยากให้มาตกแต่ง</SubLabel>
                                                {publicLink}
                                            </div>
                                            <div className="flex items-center justify-between gap-4 rounded-lg border bg-card p-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="accepting">เปิดรับการตกแต่ง</Label>
                                                    <SubLabel>เมื่อปิด ต้นไม้ยังแสดงบนสตรีม แต่ผู้ชมเพิ่มหรือแก้ของไม่ได้</SubLabel>
                                                </div>
                                                <Switch id="accepting" checked={config.accepting} disabled={isSaving} onCheckedChange={tree.handleAcceptingChange} />
                                            </div>
                                            <SmartOverlayUrlInput url={tree.overlayUrl} slug={WIDGET_SLUG} onSuccess={tree.setConfig} />
                                        </div>
                                    </WidgetSettingsCardContent>
                                    <WidgetSettingsCardFooter>
                                        <DeleteWidgetButton onDelete={tree.handleDelete} isLoading={isSaving} />
                                    </WidgetSettingsCardFooter>
                                </WidgetSettingsCard>
                            </TabsContent>
                        </>
                    )}
                </Tabs>
            )}
        </WidgetConfigLayout>
    );
}
