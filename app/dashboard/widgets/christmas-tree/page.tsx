import { fetchData, getWidgetTypeMeta } from "@/lib/data-access";
import type { ChristmasTreeConfig } from "@/features/christmas-tree/types";
import { ChristmasTreeWidget } from "@/features/christmas-tree/components/ChristmasTreeWidget";
import { WidgetTypeLoadError } from "@/components/widget/WidgetTypeLoadError";

const SLUG = "christmas-tree";

async function getChristmasTreeServer(): Promise<ChristmasTreeConfig | null> {
    try {
        const config = await fetchData<ChristmasTreeConfig>("/api/v1/christmas-tree");
        // Not enabled yet: the endpoint answers 404, which fetchData reports as null
        return config && !Array.isArray(config) ? config : null;
    } catch {
        return null;
    }
}

export default async function ChristmasTreeWidgetPage() {
    const [config, widgetType] = await Promise.all([getChristmasTreeServer(), getWidgetTypeMeta(SLUG)]);
    if (widgetType === undefined) return <WidgetTypeLoadError slug={SLUG} reason="fetch-failed" />;
    if (widgetType === null) return <WidgetTypeLoadError slug={SLUG} reason="not-found" />;
    return <ChristmasTreeWidget initialConfig={config} widgetType={widgetType} />;
}
