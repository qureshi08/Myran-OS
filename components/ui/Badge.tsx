import React from "react";
import { cn, getStatusColor, formatStatusLabel } from "@/lib/utils";

interface BadgeProps {
    status: string;
    className?: string;
}

const colorMap: Record<string, string> = {
    active:
        "bg-[#E8F5E9] text-[#2E7D32]",
    pending:
        "bg-[#FFF3E0] text-[#E65100]",
    warning:
        "bg-[#FFF8E1] text-[#F57F17]",
    info:
        "bg-[#E3F2FD] text-[#1565C0]",
    purple:
        "bg-[#F3E5F5] text-[#6A1B9A]",
};

export function Badge({ status, className }: BadgeProps) {
    const variant = getStatusColor(status);
    return (
        <span
            className={cn(
                "inline-flex items-center rounded-full px-3 py-0.5 text-[11px] font-medium uppercase tracking-[0.06em]",
                colorMap[variant] || colorMap.info,
                className
            )}
            style={{ fontFamily: "var(--font-dm-mono), ui-monospace, monospace" }}
        >
            {formatStatusLabel(status)}
        </span>
    );
}
