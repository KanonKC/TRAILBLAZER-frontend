"use client";

import { usePathname } from "next/navigation";
import { Footer } from "@/components/landing/footer";

export function ConditionalFooter() {
  const pathname = usePathname();
  const hidesFooter = pathname?.startsWith("/overlays/") || pathname?.startsWith("/recap") || pathname?.startsWith("/tree/");
  return hidesFooter ? null : <Footer />;
}
