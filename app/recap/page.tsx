import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { RecapStory } from "@/features/recap/components/RecapStory";
import { MOCK_EMPTY_RECAP, MOCK_RECAP } from "@/features/recap/mock-data";
import { RecapData } from "@/features/recap/types";

export const metadata: Metadata = {
    title: "Recap 2026 · TRAILBLAZER",
    description: "ดูว่าปีนี้ Widget ช่วยงานคุณไปกี่ครั้ง",
};

const RECAP_YEAR = 2026;

/** The API leaves out the channel name and avatar; the story takes them from the signed-in user. */
type RecapApiResponse = Omit<RecapData, "channelName" | "channelAvatarUrl">;

async function getRecapServer(): Promise<RecapData> {
    const cookieStore = await cookies();
    const cookieHeader = cookieStore.getAll().map((cookie) => `${cookie.name}=${cookie.value}`).join("; ");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

    const response = await fetch(`${baseUrl}/api/v1/recap/${RECAP_YEAR}`, {
        headers: { Cookie: cookieHeader },
        cache: "no-store",
    });

    if (response.status === 401) redirect("/login");
    // A failed fetch must not look like "no activations", so let the error boundary handle it.
    if (!response.ok) throw new Error(`Failed to load recap (${response.status})`);

    const recap = (await response.json()) as RecapApiResponse;
    return { ...recap, channelName: "" };
}

export default async function RecapPage({ searchParams }: { searchParams: Promise<{ mock?: string }> }) {
    const { mock } = await searchParams;
    // `?mock=` previews the design states without data, in development only.
    if (process.env.NODE_ENV !== "production" && mock) {
        return <RecapStory initialRecap={mock === "empty" ? MOCK_EMPTY_RECAP : MOCK_RECAP} />;
    }
    const recap = await getRecapServer();
    return <RecapStory initialRecap={recap} />;
}
