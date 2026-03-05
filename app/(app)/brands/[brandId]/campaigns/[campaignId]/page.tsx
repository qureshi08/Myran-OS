"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Layers, Plus, FileText, ArrowRight } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Campaign, SubmissionRound } from "@/types/database";

export default function CampaignDetailPage({
    params,
}: {
    params: Promise<{ brandId: string; campaignId: string }>;
}) {
    const { brandId, campaignId } = use(params);
    const [campaign, setCampaign] = useState<Campaign | null>(null);
    const [rounds, setRounds] = useState<SubmissionRound[]>([]);
    const [loading, setLoading] = useState(true);
    const [creatingRound, setCreatingRound] = useState(false);
    const supabase = createClient();

    useEffect(() => {
        loadData();
    }, [campaignId]);

    async function loadData() {
        setLoading(true);
        const [campRes, roundsRes] = await Promise.all([
            supabase.from("campaigns").select("*").eq("id", campaignId).single(),
            supabase
                .from("submission_rounds")
                .select("*, assets(id)")
                .eq("campaign_id", campaignId)
                .order("round_number", { ascending: true }),
        ]);
        setCampaign(campRes.data);
        setRounds(roundsRes.data || []);
        setLoading(false);
    }

    async function handleNewRound() {
        setCreatingRound(true);
        const nextNumber = rounds.length > 0 ? Math.max(...rounds.map((r) => r.round_number)) + 1 : 1;
        await supabase.from("submission_rounds").insert({
            campaign_id: campaignId,
            round_number: nextNumber,
            status: "in_production",
        });
        setCreatingRound(false);
        loadData();
    }

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="skeleton h-10 w-64 rounded-lg" />
                <div className="skeleton h-32 rounded-xl" />
                <div className="skeleton h-48 rounded-xl" />
            </div>
        );
    }

    if (!campaign) return null;

    return (
        <div className="animate-fade-in">
            {/* Header */}
            <div className="flex items-start justify-between mb-6">
                <div>
                    <h1 className="text-display-md text-[#111111]">{campaign.name}</h1>
                    <div className="flex items-center gap-3 mt-2">
                        <Badge status={campaign.status} />
                        {campaign.type && (
                            <span
                                className="px-2 py-0.5 rounded-full bg-[#f5f5f5] text-[11px] text-[#555555] uppercase tracking-[0.04em]"
                                style={{ fontFamily: "var(--font-dm-mono), ui-monospace, monospace" }}
                            >
                                {campaign.type.replace("_", " ")}
                            </span>
                        )}
                        {campaign.timeline_start && (
                            <span className="text-mono text-[#999999]">
                                {formatDate(campaign.timeline_start)}
                                {campaign.timeline_end && ` → ${formatDate(campaign.timeline_end)}`}
                            </span>
                        )}
                    </div>
                </div>
                <Button onClick={handleNewRound} disabled={creatingRound}>
                    <Plus size={16} />
                    {creatingRound ? "Creating…" : "New Round"}
                </Button>
            </div>

            {/* Brief */}
            {campaign.brief_text && (
                <div className="mb-8">
                    <SectionLabel>Campaign Brief</SectionLabel>
                    <Card>
                        <div className="flex items-start gap-3">
                            <FileText size={18} className="text-[#C9A96E] mt-0.5 flex-shrink-0" />
                            <p className="text-body-md text-[#555555] whitespace-pre-wrap">
                                {campaign.brief_text}
                            </p>
                        </div>
                    </Card>
                </div>
            )}

            {/* Submission Rounds */}
            <div className="mb-8">
                <SectionLabel>Submission Rounds</SectionLabel>
                {rounds.length === 0 ? (
                    <EmptyState
                        icon={Layers}
                        title="No submission rounds yet"
                        description="Create your first round to start uploading assets"
                        actionLabel="+ New Round"
                        onAction={handleNewRound}
                    />
                ) : (
                    <div className="space-y-3">
                        {rounds.map((round) => (
                            <Card key={round.id} interactive>
                                <Link
                                    href={`/brands/${brandId}/campaigns/${campaignId}/rounds/${round.id}`}
                                    className="flex items-center justify-between"
                                >
                                    <div>
                                        <div className="flex items-center gap-3">
                                            <h3 className="text-heading-sm text-[#111111]">
                                                Round {round.round_number}
                                            </h3>
                                            <Badge status={round.status} />
                                        </div>
                                        <div className="flex items-center gap-3 mt-2">
                                            <span className="text-mono text-[#999999]">
                                                {Array.isArray((round as unknown as Record<string, unknown>).assets)
                                                    ? `${((round as unknown as Record<string, unknown>).assets as unknown[]).length} assets`
                                                    : "0 assets"}
                                            </span>
                                            {round.submitted_at && (
                                                <span className="text-mono text-[#999999]">
                                                    Submitted {formatDate(round.submitted_at)}
                                                </span>
                                            )}
                                            {round.approved_at && (
                                                <span className="text-mono text-[#2E7D32]">
                                                    Approved {formatDate(round.approved_at)}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <ArrowRight size={16} className="text-[#999999]" />
                                </Link>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
