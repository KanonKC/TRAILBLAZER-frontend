import { WidgetTypeLoadError } from "@/components/widget/WidgetTypeLoadError";
import { NewYearCountdownWidget } from "@/features/new-year-countdown/components/NewYearCountdownWidget";
import { NewYearCountdownConfig } from "@/features/new-year-countdown/types";
import { fetchData, getWidgetTypeMeta } from "@/lib/data-access";

const SLUG = "new-year-countdown";

export default async function NewYearCountdownPage() {
    const [config, widgetType] = await Promise.all([
        fetchData<NewYearCountdownConfig>(`/api/v1/${SLUG}`),
        getWidgetTypeMeta(SLUG),
    ]);
    if (widgetType === undefined) return <WidgetTypeLoadError slug={SLUG} reason="fetch-failed" />;
    if (widgetType === null) return <WidgetTypeLoadError slug={SLUG} reason="not-found" />;
    return <NewYearCountdownWidget initialConfig={config} widgetType={widgetType} />;
}
