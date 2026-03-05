"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SectionLabel } from "@/components/ui/SectionLabel";
import {
    Layers,
    CheckSquare,
    TrendingUp,
    MessageSquare,
    ArrowRight,
} from "lucide-react";
import { formatDate, formatRelativeDate, formatStatusLabel } from "@/lib/utils";
import type { Brand, Campaign, Task, Note, SubmissionRound } from "@/types/database";

// Phase progress bar
const brandPhases: string[] = [
    "onboarding",
    "active",
    "in_delivery",
    "retainer",
    "completed",
];

function PhaseProgressBar({ currentPhase }: { currentPhase: string }) {
    const currentIndex = brandPhases.indexOf(currentPhase);
    return (
        <div className="flex items-center gap-1 mb-8">
            {brandPhases.map((phase, i) => (
                <div key={phase} className="flex-1">
                    <div
                        className="h-2 rounded-full transition-all"
                        style={{
                            backgroundColor:
                                i < currentIndex
                                    ? "#C9A96E"
                                    : i === currentIndex
                                        ? "#0F0F0F"
                                        : "#E8E8E8",
                        }}
                    />
                    <p
                        className="mt-1.5 text-[10px] uppercase tracking-[0.06em] text-center"
                        style={{
                            fontFamily: "var(--font-dm-mono), ui-monospace, monospace",
                            color: i <= currentIndex ? "#111111" : "#999999",
                        }}
                    >
                        {formatStatusLabel(phase)}
                    </p>
                </div>
            ))}
        </div>
    );
}

export default function BrandOverview({
    params,
}: {
    params: Promise<{ brandId: string }>;
}) {
    const { brandId } = use(params);
    const [brand, setBrand] = useState<Brand | null>(null);
    const [stats, setStats] = useState({
        collections: 0,
        activeCampaigns: 0,
        pendingTasks: 0,
        openRounds: 0,
    });
    const [recentTasks, setRecentTasks] = useState<Task[]>([]);
    const [latestNote, setLatestNote] = useState<Note | null>(null);
    const [latestRound, setLatestRound] = useState<
        (SubmissionRound & { campaign?: Campaign }) | null
    >(null);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        async function load() {
            setLoading(true);
            const [brandRes, collectionsRes, campaignsRes, tasksRes, notesRes, roundsRes] =
                await Promise.all([
                    supabase.from("brands").select("*").eq("id", brandId).single(),
                    supabase.from("collections").select("id").eq("brand_id", brandId).eq("status", "active"),
                    supabase.from("campaigns").select("id").eq("brand_id", brandId).not("status", "eq", "delivered"),
                    supabase.from("tasks").select("*").eq("brand_id", brandId).eq("status", "open").order("due_date", { ascending: true }),
                    supabase.from("notes").select("*").eq("brand_id", brandId).eq("type", "client_facing").order("created_at", { ascending: false }).limit(1),
                    supabase
                        .from("submission_rounds")
                        .select("*, campaigns!inner(*)")
                        .eq("campaigns.brand_id", brandId)
                        .order("created_at", { ascending: false })
                        .limit(1),
                ]);

            setBrand(brandRes.data);
            setStats({
                collections: collectionsRes.data?.length || 0,
                activeCampaigns: campaignsRes.data?.length || 0,
                pendingTasks: tasksRes.data?.length || 0,
                openRounds: 0,
            });
            setRecentTasks((tasksRes.data || []).slice(0, 5));
            setLatestNote(notesRes.data?.[0] || null);
            setLatestRound(roundsRes.data?.[0] || null);
            setLoading(false);
        }
        load();
    }, [brandId, supabase]);

    if (loading) {
        return (
            <div className="animate-fade-in space-y-6">
                <div className="skeleton h-10 w-48 rounded-lg" />
                <div className="skeleton h-8 w-full rounded-lg" />
                <div className="grid grid-cols-3 gap-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="skeleton h-24 rounded-xl" />
                    ))}
                </div>
            </div>
        );
    }

    if (!brand) return null;

    return (
        <div className="animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between mb-2">
                <div>
                    <h1 className="text-display-lg text-[#111111]">{brand.name}</h1>
                    <div className="flex items-center gap-3 mt-2">
                        <Badge status={brand.status} />
                        {brand.region && (
                            <span className="text-mono text-[#999999]">{brand.region}</span>
                        )}
                    </div>
                </div>
            </div>

            {/* Phase Progress */}
            <div className="mt-6">
                <PhaseProgressBar currentPhase={brand.status} />
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                <Card className="text-center py-5">
                    <div className="flex items-center justify-center mb-2">
                        <Layers size={18} className="text-[#C9A96E]" />
                    </div>
                    <p className="text-[24px] font-semibold text-[#111111]">
                        {stats.collections}
                    </p>
                    <p className="text-label mt-1">Collections</p>
                </Card>
                <Card className="text-center py-5">
                    <div className="flex items-center justify-center mb-2">
                        <CheckSquare size={18} className="text-[#E65100]" />
                    </div>
                    <p className="text-[24px] font-semibold text-[#111111]">
                        {stats.pendingTasks}
                    </p>
                    <p className="text-label mt-1">Pending Tasks</p>
                </Card>
                <Card className="text-center py-5">
                    <div className="flex items-center justify-center mb-2">
                        <TrendingUp size={18} className="text-[#1565C0]" />
                    </div>
                    <p className="text-[24px] font-semibold text-[#111111]">
                        {stats.activeCampaigns}
                    </p>
                    <p className="text-label mt-1">Active Campaigns</p>
                </Card>
            </div>

            {/* Pending Actions */}
            {recentTasks.length > 0 && (
                <div className="mb-8">
                    <SectionLabel>Pending Actions</SectionLabel>
                    <div className="bg-[#F5ECD8] border-l-4 border-[#C9A96E] rounded-lg p-4 space-y-3">
                        {recentTasks.map((task) => (
                            <div key={task.id} className="flex items-center justify-between">
                                <div>
                                    <p className="text-body-md font-medium text-[#111111]">
                                        {task.title}
                                    </p>
                                    <p className="text-mono text-[#999999] mt-0.5">
                                        {task.owner === "client" ? "Client" : "Studio"} ·{" "}
                                        {task.due_date ? `Due ${formatDate(task.due_date)}` : "No due date"}
                                    </p>
                                </div>
                                <Badge status={task.status} />
                            </div>
                        ))}
                        <Link
                            href={`/brands/${brandId}/tasks`}
                            className="text-body-sm text-[#C9A96E] hover:text-[#A07840] transition-colors flex items-center gap-1 mt-2"
                        >
                            View all tasks <ArrowRight size={14} />
                        </Link>
                    </div>
                </div>
            )}

            {/* Latest Submission Round */}
            {latestRound && (
                <div className="mb-8">
                    <SectionLabel>Latest Submission</SectionLabel>
                    <Card interactive>
                        <Link
                            href={`/brands/${brandId}/campaigns/${latestRound.campaign_id}/rounds/${latestRound.id}`}
                            className="block"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-heading-sm text-[#111111]">
                                        {latestRound.campaign?.name || "Campaign"} — Round{" "}
                                        {latestRound.round_number}
                                    </p>
                                    <p className="text-mono text-[#999999] mt-1">
                                        {latestRound.submitted_at
                                            ? `Submitted ${formatRelativeDate(latestRound.submitted_at)}`
                                            : formatRelativeDate(latestRound.created_at)}
                                    </p>
                                </div>
                                <Badge status={latestRound.status} />
                            </div>
                        </Link>
                    </Card>
                </div>
            )}

            {/* Latest Note */}
            {latestNote && (
                <div className="mb-8">
                    <SectionLabel>Latest Note</SectionLabel>
                    <Card>
                        <p className="text-body-md text-[#111111] line-clamp-3">
                            {latestNote.body}
                        </p>
                        <p className="text-mono text-[#999999] mt-2">
                            {formatRelativeDate(latestNote.created_at)}
                        </p>
                    </Card>
                </div>
            )}
        </div>
    );
}
