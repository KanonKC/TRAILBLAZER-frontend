import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WidgetCard } from "@/app/dashboard/widgets/_components/WidgetCard";
import { WIDGET_OVERVIEWS } from "@/constants/widgetOverviews";
import { WidgetTypeMeta } from "@/services/widget.service";

vi.mock("@/components/widget/WidgetStatusSwitch", () => ({ WidgetStatusSwitch: () => null }));

const renderCard = (slug: string) => render(
    <WidgetCard
        widgetType={{ slug, display_name: slug, description: "จากฐานข้อมูล", availability: "active" } as WidgetTypeMeta}
        isAuthenticated
        isWhitelisted={false}
    />,
);

describe("gallery card description", () => {
    it.each(Object.entries(WIDGET_OVERVIEWS))("shows the overview text of %s", (slug, overview) => {
        renderCard(slug);
        expect(screen.getByText(overview)).toBeInTheDocument();
        expect(screen.queryByText("จากฐานข้อมูล")).not.toBeInTheDocument();
    });

    it("falls back to the stored description for a widget without an overview", () => {
        renderCard("brand-new-widget");
        expect(screen.getByText("จากฐานข้อมูล")).toBeInTheDocument();
    });
});
