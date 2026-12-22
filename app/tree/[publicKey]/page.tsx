import type { Metadata } from "next";
import { DecorateTreePage } from "@/features/christmas-tree/components/DecorateTreePage";

export const metadata: Metadata = {
    title: "มาช่วยกันแต่งต้นคริสต์มาส | TRAILBLAZER",
    description: "เลือกของตกแต่งหนึ่งชิ้นไปแขวนบนต้นคริสต์มาสของสตรีม ไม่ต้องล็อกอิน",
    // The link is meant for the people the streamer gives it to
    robots: { index: false },
};

export default async function PublicTreePage({ params }: { params: Promise<{ publicKey: string }> }) {
    const { publicKey } = await params;
    return <DecorateTreePage publicKey={publicKey} />;
}
