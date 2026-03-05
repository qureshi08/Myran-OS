import React from "react";
import { TopNav } from "@/components/layout/TopNav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <TopNav />
            <main className="pt-12">{children}</main>
        </>
    );
}
