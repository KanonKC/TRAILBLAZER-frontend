"use client";

import { Dice5, Play, Settings, Zap } from "lucide-react";
import Link from "next/link";
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { getWidgetOverview } from "@/constants/widgetOverviews";
import { ExtendedWidget, WidgetTypeMeta } from "@/services/widget.service";
import { Button } from "@/components/ui/button";
import { WidgetStatusSwitch } from "@/components/widget/WidgetStatusSwitch";

interface WidgetCardProps {
    widgetType: WidgetTypeMeta;
    isAuthenticated: boolean;
    isWhitelisted: boolean;
    apiWidget?: ExtendedWidget;
    onSuccess?: () => void;
}

export const WidgetCard = ({
    widgetType,
    isAuthenticated,
    isWhitelisted,
    apiWidget,
    onSuccess
}: WidgetCardProps) => {
    const { display_name: title, description, icon_url, href, theme_color } = widgetType;
    const isActive = widgetType.availability === "active" || (widgetType.availability === "whitelist_only" && isWhitelisted);
    const isEnabled = apiWidget?.enabled || false;
    const hasMultipleConfigs = widgetType.slug === "random-pool";

    return (
        <Card className="h-full transition-all hover:border-primary/50 hover:shadow-md group relative overflow-hidden">
            {!isActive && (
                <div className="absolute inset-0 bg-background/40 z-10 rounded-[inherit]" />
            )}
            <CardHeader>
                <div className="flex items-center gap-4 mb-2 justify-between">
                    <div className="flex items-center gap-4">
                        <div
                            className="p-3 rounded-xl group-hover:scale-110 transition-transform"
                            style={theme_color ? { backgroundColor: `${theme_color}1a`, color: theme_color } : undefined}
                        >
                            {icon_url ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={icon_url}
                                    alt={title}
                                    className="w-6 h-6"
                                    onError={(e) => { e.currentTarget.style.visibility = "hidden"; }}
                                />
                            ) : hasMultipleConfigs ? (
                                <Dice5 className="w-6 h-6" />
                            ) : (
                                <div className="w-6 h-6" />
                            )}
                        </div>
                        <CardTitle className="text-xl transition-colors">
                            {title}
                        </CardTitle>
                    </div>
                    {apiWidget && isActive && !hasMultipleConfigs && (
                        <div onClick={(e) => e.preventDefault()}>
                            <WidgetStatusSwitch
                                widgetId={apiWidget.id}
                                isEnabled={isEnabled}
                                onSuccess={onSuccess}
                            />
                        </div>
                    )}
                </div>
                <CardDescription className="text-base">
                    {getWidgetOverview(widgetType.slug, description)}
                </CardDescription>
                {(hasMultipleConfigs || apiWidget?.widget_type?.cost !== undefined) && (
                    <div className="flex items-center gap-1 mt-1">
                        <span className="inline-flex items-center gap-1 rounded-full bg-supernova/10 px-2 py-0.5 text-sm font-medium text-supernova">
                            <Zap className="h-3 w-3" />
                            {hasMultipleConfigs ? "1 พอยท์ต่อ Config ที่เปิดใช้" : `${apiWidget?.widget_type?.cost} พอยท์`}
                        </span>
                    </div>
                )}
            </CardHeader>
            {isActive && (
                <CardContent className="mt-auto flex justify-end">
                    {href ? (
                        <Link href={href} className="text-sm font-medium text-primary hover:underline">
                            <Button
                                variant={!apiWidget ? "default" : "outline"}
                            >
                                {
                                    !isAuthenticated ? (
                                        <>
                                        <Play className=""/>
                                        เปิดใช้งานวิดเจ็ต</>
                                    ) : hasMultipleConfigs ? (
                                        <><Settings />จัดการ Configs</>
                                    ) : apiWidget ? (
                                        <>
                                            <Settings />
                                            ตั้งค่าวิดเจ็ต
                                        </>
                                    ) : (
                                        <>
                                            <Play />
                                            เปิดใช้งานวิดเจ็ต
                                        </>
                                    )
                                }
                            </Button>
                        </Link>
                    ) : (
                        <Button variant={!apiWidget ? "default" : "outline"} disabled>
                            {
                                apiWidget ? (
                                    <>
                                        <Settings />
                                        ตั้งค่าวิดเจ็ต
                                    </>
                                ) : (
                                    <>
                                        <Play />
                                        เปิดใช้งานวิดเจ็ต
                                    </>
                                )
                            }
                        </Button>
                    )}
                </CardContent>
            )}
            {!isActive && (
                <div className="relative z-20 mx-4 rounded-lg bg-warning/20 border border-warning/40 px-3 py-2 text-sm text-warning text-center">
                    วิดเจ็ตนี้ถูกปิดใช้งานชั่วคราว
                </div>
            )}
        </Card>
    );
};
