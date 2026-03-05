"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    LayoutDashboard,
    Layers,
    Camera,
    FolderOpen,
    CheckSquare,
    MessageSquare,
} from "lucide-react";

interface SidebarProps {
    brandId: string;
    brandName?: string;
    isStudioRole?: boolean;
}

const navItems = [
    { label: "Overview", href: "", icon: LayoutDashboard },
    { label: "Collections", href: "/collections", icon: Layers },
    { label: "Campaigns", href: "/campaigns", icon: Camera },
    { label: "Resources", href: "/resources", icon: FolderOpen },
    { label: "Tasks", href: "/tasks", icon: CheckSquare },
    { label: "Notes", href: "/notes", icon: MessageSquare },
];

export function Sidebar({ brandId, brandName, isStudioRole }: SidebarProps) {
    const pathname = usePathname();
    const basePath = `/brands/${brandId}`;

    const isActive = (href: string) => {
        if (href === "") {
            return pathname === basePath || pathname === `${basePath}/`;
        }
        return pathname.startsWith(`${basePath}${href}`);
    };

    return (
        <aside className="fixed left-0 top-12 bottom-0 w-60 bg-[#FAFAF8] border-r border-[#E8E8E8] z-30 hidden md:block">
            {/* Brand name */}
            <div className="px-5 pt-6 pb-4">
                {brandName && (
                    <h2
                        className="text-[20px] font-semibold text-[#111111] truncate"
                        style={{ fontFamily: "var(--font-cormorant), serif" }}
                    >
                        {brandName}
                    </h2>
                )}
                {isStudioRole && (
                    <Link
                        href="/studio"
                        className="text-[11px] text-[#999999] hover:text-[#C9A96E] transition-colors mt-1 inline-block uppercase tracking-[0.08em]"
                        style={{ fontFamily: "var(--font-dm-sans), system-ui, sans-serif" }}
                    >
                        ← Back to Studio
                    </Link>
                )}
            </div>

            {/* Navigation */}
            <nav className="px-3">
                {navItems.map((item) => {
                    const active = isActive(item.href);
                    return (
                        <Link
                            key={item.label}
                            href={`${basePath}${item.href}`}
                            className={cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-lg mb-0.5 text-[14px] transition-all duration-100",
                                active
                                    ? "bg-[#F5ECD8] text-[#111111] border-l-2 border-[#C9A96E] font-medium"
                                    : "text-[#999999] hover:text-[#111111] hover:bg-[#f5f5f5]"
                            )}
                            style={{ fontFamily: "var(--font-dm-sans), system-ui, sans-serif" }}
                        >
                            <item.icon size={18} strokeWidth={active ? 2 : 1.5} />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}
