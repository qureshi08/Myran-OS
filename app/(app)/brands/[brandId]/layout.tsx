"use client";

import React, { useEffect, useState, use } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { createClient } from "@/lib/supabase/client";

export default function BrandLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{ brandId: string }>;
}) {
    const { brandId } = use(params);
    const [brandName, setBrandName] = useState("");
    const supabase = createClient();

    useEffect(() => {
        async function loadBrand() {
            const { data } = await supabase
                .from("brands")
                .select("name")
                .eq("id", brandId)
                .single();
            if (data) setBrandName(data.name);
        }
        loadBrand();
    }, [brandId, supabase]);

    return (
        <div className="flex">
            <Sidebar brandId={brandId} brandName={brandName} isStudioRole />
            <div className="md:ml-60 flex-1 min-h-[calc(100vh-48px)]">
                <div className="max-w-[1200px] mx-auto px-6 md:px-12 py-8">
                    {children}
                </div>
            </div>
        </div>
    );
}
