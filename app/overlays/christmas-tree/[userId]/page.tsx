"use client"

import { useParams, useSearchParams } from "next/navigation"
import { ChristmasTreeOverlay } from "@/features/christmas-tree/components/ChristmasTreeOverlay"

export default function ChristmasTreeOverlayPage() {
    const params = useParams()
    const searchParams = useSearchParams()
    return <ChristmasTreeOverlay userId={params.userId as string} overlayKey={searchParams.get("key") ?? undefined} />
}
