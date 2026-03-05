import React from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "gold" | "destructive" | "ghost";
    size?: "sm" | "default";
    children: React.ReactNode;
}

export function Button({
    variant = "primary",
    size = "default",
    className,
    children,
    ...props
}: ButtonProps) {
    return (
        <button
            className={cn(
                "inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 cursor-pointer",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "active:scale-[0.97]",
                size === "sm" && "h-9 px-3 text-[13px] rounded-lg",
                size === "default" && "h-10 px-4 text-[13px] rounded-lg",
                variant === "primary" &&
                "bg-[#0F0F0F] text-white hover:bg-[#222222]",
                variant === "secondary" &&
                "bg-white text-[#0F0F0F] border border-[#dddddd] hover:border-[#0F0F0F]",
                variant === "gold" &&
                "bg-[#C9A96E] text-white hover:bg-[#A07840]",
                variant === "destructive" &&
                "bg-white text-[#C62828] border border-[#C62828] hover:bg-[#FFEBEE]",
                variant === "ghost" &&
                "bg-transparent text-[#555555] hover:text-[#0F0F0F]",
                className
            )}
            style={{ fontFamily: "var(--font-dm-sans), system-ui, sans-serif" }}
            {...props}
        >
            {children}
        </button>
    );
}
