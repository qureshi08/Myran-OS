import React from "react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    interactive?: boolean;
    children: React.ReactNode;
}

export function Card({
    interactive = false,
    className,
    children,
    ...props
}: CardProps) {
    return (
        <div
            className={cn(
                "bg-white border border-[#E8E8E8] rounded-xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06)]",
                interactive &&
                "cursor-pointer transition-all duration-150 hover:border-[#0F0F0F] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)]",
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
}
