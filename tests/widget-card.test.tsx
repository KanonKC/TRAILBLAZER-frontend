import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WidgetCard } from "@/app/dashboard/widgets/_components/WidgetCard";
import { WidgetTypeMeta } from "@/services/widget.service";

vi.mock("@/components/widget/WidgetStatusSwitch", () => ({ WidgetStatusSwitch: () => null }));

const renderCard = (short_description?: string | null) => render(
    <WidgetCard
        widgetType={{ slug: "drop-image", display_name: "Drop Image", description: "คำอธิบายเต็ม", short_description, availability: "active" } as WidgetTypeMeta}
        isAuthenticated
        isWhitelisted={false}
    />,
);

describe("gallery card description", () => {
    it("shows the short description", () => {
        renderCard("แบบสั้น");
        expect(screen.getByText("แบบสั้น")).toBeInTheDocument();
        expect(screen.queryByText("คำอธิบายเต็ม")).not.toBeInTheDocument();
    });

    it.each([undefined, null, ""])("falls back to the description when it is %j", (value) => {
        renderCard(value);
        expect(screen.getByText("คำอธิบายเต็ม")).toBeInTheDocument();
    });
});
