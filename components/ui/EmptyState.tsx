import React from "react";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import { Button } from "./Button";

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    description: string;
    actionLabel?: string;
    onAction?: () => void;
    className?: string;
}

export function EmptyState({
    icon: Icon,
    title,
    description,
    actionLabel,
    onAction,
    className,
}: EmptyStateProps) {
    return (
        <div
            className={cn(
                "flex flex-col items-center justify-center text-center max-w-[320px] mx-auto py-16",
                className
            )}
        >
            <Icon size={32} className="text-[#999999] mb-4" strokeWidth={1.5} />
            <h3
                className="text-[15px] font-semibold text-[#111111] mb-1"
                style={{ fontFamily: "var(--font-dm-sans), system-ui, sans-serif" }}
            >
                {title}
            </h3>
            <p
                className="text-[13px] text-[#999999] mb-6"
                style={{ fontFamily: "var(--font-dm-sans), system-ui, sans-serif" }}
            >
                {description}
            </p>
            {actionLabel && onAction && (
                <Button onClick={onAction}>{actionLabel}</Button>
            )}
        </div>
    );
}
