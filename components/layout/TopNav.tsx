"use client";

import React from "react";
import Link from "next/link";
import { Bell, Search, LogOut, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface TopNavProps {
    userName?: string;
    userRole?: string;
    breadcrumbs?: { label: string; href?: string }[];
}

export function TopNav({ userName, userRole, breadcrumbs }: TopNavProps) {
    const router = useRouter();

    const handleLogout = async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        router.push("/login");
    };

    return (
        <header className="fixed top-0 left-0 right-0 z-40 h-12 bg-[#0F0F0F] flex items-center px-5">
            {/* Logo */}
            <Link href="/studio" className="flex items-center gap-3 mr-6">
                <span
                    className="text-[18px] font-semibold text-[#FAFAF8] tracking-wide"
                    style={{ fontFamily: "var(--font-cormorant), serif" }}
                >
                    MYRAN
                </span>
            </Link>

            {/* Breadcrumbs */}
            {breadcrumbs && breadcrumbs.length > 0 && (
                <nav className="flex items-center gap-1.5 text-[13px]" style={{ fontFamily: "var(--font-dm-sans), system-ui, sans-serif" }}>
                    {breadcrumbs.map((crumb, i) => (
                        <React.Fragment key={i}>
                            <span className="text-[#555555]">/</span>
                            {crumb.href ? (
                                <Link
                                    href={crumb.href}
                                    className="text-[#999999] hover:text-[#FAFAF8] transition-colors"
                                >
                                    {crumb.label}
                                </Link>
                            ) : (
                                <span className="text-[#FAFAF8]">{crumb.label}</span>
                            )}
                        </React.Fragment>
                    ))}
                </nav>
            )}

            {/* Right side */}
            <div className="ml-auto flex items-center gap-3">
                {(userRole === "studio_admin" || userRole === "studio_member") && (
                    <button
                        className="p-1.5 rounded-lg text-[#999999] hover:text-[#FAFAF8] transition-colors cursor-pointer"
                        aria-label="Search"
                    >
                        <Search size={16} />
                    </button>
                )}
                <button
                    className="p-1.5 rounded-lg text-[#999999] hover:text-[#FAFAF8] transition-colors cursor-pointer"
                    aria-label="Notifications"
                >
                    <Bell size={16} />
                </button>

                {/* User */}
                <div className="flex items-center gap-2 pl-3 border-l border-[#2A2A2A]">
                    <div className="w-7 h-7 rounded-full bg-[#C9A96E] flex items-center justify-center">
                        <User size={14} className="text-white" />
                    </div>
                    {userName && (
                        <span
                            className="text-[12px] text-[#999999] hidden md:block"
                            style={{ fontFamily: "var(--font-dm-sans), system-ui, sans-serif" }}
                        >
                            {userName}
                        </span>
                    )}
                    <button
                        onClick={handleLogout}
                        className="p-1.5 rounded-lg text-[#999999] hover:text-[#FAFAF8] transition-colors cursor-pointer"
                        aria-label="Sign out"
                    >
                        <LogOut size={14} />
                    </button>
                </div>
            </div>
        </header>
    );
}
