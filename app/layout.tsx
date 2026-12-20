import type { Metadata } from "next";
import { Anuphan, Kanit, Geist_Mono } from "next/font/google";
import "./globals.css";

const anuphan = Anuphan({
  subsets: ['latin', 'thai'],
  variable: '--font-sans',
});

const kanit = Kanit({
  subsets: ['latin'],
  weight: ['300', '400', '600', '700', '800'],
  variable: '--font-kanit',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
});

export const metadata: Metadata = {
  title: "TRAILBLAZER",
  description: "เชื่อมต่อและยกระดับประสบการณ์ Twitch ของคุณด้วยเครื่องมือและการเชื่อมต่อที่ทรงพลัง",
};

import { UserProvider } from "@/components/user-context";
import Navbar from "@/components/navbar";
import { Toaster } from "@/components/ui/sonner";
import { FloatingSupport } from "@/components/floating-support";
import { ReferralTracker } from "@/components/referral-tracker";
import { ConditionalFooter } from "@/components/conditional-footer";
import { RecapReadyBar } from "@/features/recap/components/RecapReadyBar";

// ... existing imports

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={`${anuphan.variable} ${kanit.variable} ${geistMono.variable} dark`}>
      <body
        className={`font-sans antialiased min-h-screen flex flex-col`}
      >
        <UserProvider>
          <ReferralTracker />
          <Navbar />
          <RecapReadyBar />
          <main className="flex-1">
            {children}
          </main>
          <Toaster />
          <ConditionalFooter />
          {/* <FloatingSupport /> */}
        </UserProvider>
      </body>
    </html>
  );
}
