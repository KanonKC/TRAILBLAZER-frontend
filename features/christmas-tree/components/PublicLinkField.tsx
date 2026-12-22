"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, RefreshCcw } from "lucide-react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { tbToast } from "@/utils/tbToast";

/** The link the streamer hands out. Unlike the overlay URL it is not a secret, so it is shown in full. */
export function PublicLinkField({ url, onRefresh, disabled }: { url: string; onRefresh: () => void; disabled?: boolean }) {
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

    return (
        <div className="flex gap-2">
            <Input readOnly value={url} aria-label="ลิงก์สำหรับผู้ชม" onFocus={(event) => event.target.select()} className="font-mono text-sm" />
            <Button type="button" variant="secondary" size="icon" aria-label="คัดลอกลิงก์" onClick={copy}>
                {copied ? <Check className="text-success" /> : <Copy />}
            </Button>
            <Button asChild variant="secondary" size="icon">
                <a href={url} target="_blank" rel="noopener noreferrer" aria-label="เปิดหน้าตกแต่ง"><ExternalLink /></a>
            </Button>
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button type="button" variant="secondary" size="icon" aria-label="เปลี่ยนลิงก์" disabled={disabled}><RefreshCcw /></Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>เปลี่ยนลิงก์สำหรับผู้ชมหรือไม่?</AlertDialogTitle>
                        <AlertDialogDescription>
                            ลิงก์เดิมจะใช้ไม่ได้ทันที ของที่แขวนไว้แล้วยังอยู่ แต่ผู้ชมต้องใช้ลิงก์ใหม่ถ้าจะกลับมาแก้ไข
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
                        <AlertDialogAction onClick={onRefresh}>เปลี่ยนลิงก์</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
