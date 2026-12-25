"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Lock, LockOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { tbToast } from "@/utils/tbToast";

interface PublicLinkFieldProps {
    url: string;
    accepting: boolean;
    onAcceptingChange: (accepting: boolean) => void;
    disabled?: boolean;
}

const iconButton = "h-8 w-8 hover:bg-transparent";

/**
 * The link the streamer hands out. Looks like OverlayUrlInput, but this link is not a secret, so it is shown in full.
 * It cannot be reset (it ends in the Twitch username), so closing the tree is how a streamer stops people who have it.
 */
export function PublicLinkField({ url, accepting, onAcceptingChange, disabled }: PublicLinkFieldProps) {
    const [copied, setCopied] = useState(false);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            tbToast.error({ title: "คัดลอกไม่สำเร็จ", description: "เลือกข้อความในช่องแล้วคัดลอกเอง" });
        }
    };

    const lockLabel = accepting ? "ปิดรับการตกแต่ง" : "เปิดรับการตกแต่ง";

    return (
        <div className="relative">
            <Input
                readOnly
                value={url}
                aria-label="ลิงก์สำหรับผู้ชม"
                onClick={copy}
                className="cursor-pointer pr-30 font-mono text-xs md:text-xs"
            />
            <div className="absolute right-0 top-0 flex h-full items-center gap-1 pr-2">
                <Button asChild variant="ghost" size="icon" className={iconButton}>
                    <a href={url} target="_blank" rel="noopener noreferrer" aria-label="เปิดหน้าตกแต่ง" title="เปิดหน้าตกแต่ง">
                        <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    </a>
                </Button>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className={iconButton}
                    aria-label={lockLabel}
                    title={lockLabel}
                    disabled={disabled}
                    onClick={() => onAcceptingChange(!accepting)}
                >
                    {accepting ? <LockOpen className="h-4 w-4 text-muted-foreground" /> : <Lock className="h-4 w-4 text-warning" />}
                </Button>
                <Button type="button" variant="ghost" size="icon" className={iconButton} aria-label="คัดลอกลิงก์" title="คัดลอกลิงก์" onClick={copy}>
                    {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4 text-muted-foreground" />}
                </Button>
            </div>
        </div>
    );
}
