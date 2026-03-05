"use client";

import React, { useEffect, useCallback } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalProps {
    open: boolean;
    onClose: () => void;
    title?: string;
    children: React.ReactNode;
    maxWidth?: string;
}

export function Modal({
    open,
    onClose,
    title,
    children,
    maxWidth = "max-w-2xl",
}: ModalProps) {
    const handleEscape = useCallback(
        (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        },
        [onClose]
    );

    useEffect(() => {
        if (open) {
            document.addEventListener("keydown", handleEscape);
            document.body.style.overflow = "hidden";
        }
        return () => {
            document.removeEventListener("keydown", handleEscape);
            document.body.style.overflow = "";
        };
    }, [open, handleEscape]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Overlay */}
            <div
                className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-fade-in"
                onClick={onClose}
            />
            {/* Panel */}
            <div
                className={cn(
                    "relative w-full bg-white rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.10)] animate-scale-in",
                    "max-h-[90vh] overflow-y-auto",
                    maxWidth
                )}
            >
                {/* Header */}
                {title && (
                    <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8E8E8]">
                        <h2
                            className="text-[18px] font-semibold text-[#111111]"
                            style={{
                                fontFamily: "var(--font-dm-sans), system-ui, sans-serif",
                            }}
                        >
                            {title}
                        </h2>
                        <button
                            onClick={onClose}
                            className="p-1 rounded-lg text-[#999999] hover:text-[#111111] hover:bg-[#f5f5f5] transition-colors cursor-pointer"
                            aria-label="Close modal"
                        >
                            <X size={20} />
                        </button>
                    </div>
                )}
                {!title && (
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-1 rounded-lg text-[#999999] hover:text-[#111111] hover:bg-[#f5f5f5] transition-colors cursor-pointer z-10"
                        aria-label="Close modal"
                    >
                        <X size={20} />
                    </button>
                )}
                {/* Content */}
                <div className="p-6">{children}</div>
            </div>
        </div>
    );
}
