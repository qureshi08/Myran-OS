"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Camera, Plus } from "lucide-react";
import { formatDate, formatRelativeDate } from "@/lib/utils";
import type { Campaign } from "@/types/database";

export default function CampaignsPage({
    params,
}: {
    params: Promise<{ brandId: string }>;
}) {
    const { brandId } = use(params);
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [loading, setLoading] = useState(true);
    const [showNew, setShowNew] = useState(false);
    const [creating, setCreating] = useState(false);
    const [form, setForm] = useState({
        name: "",
        type: "",
        brief_text: "",
        timeline_start: "",
        timeline_end: "",
        budget_range: "",
    });
    const supabase = createClient();

    useEffect(() => {
        loadCampaigns();
    }, [brandId]);

    async function loadCampaigns() {
        setLoading(true);
        const { data } = await supabase
            .from("campaigns")
            .select("*, submission_rounds(id)")
            .eq("brand_id", brandId)
            .order("created_at", { ascending: false });
        setCampaigns(data || []);
        setLoading(false);
    }

    async function handleCreate(e: React.FormEvent) {
        e.preventDefault();
        setCreating(true);
        await supabase.from("campaigns").insert({
            brand_id: brandId,
            name: form.name,
            type: form.type || null,
            brief_text: form.brief_text || null,
            timeline_start: form.timeline_start || null,
            timeline_end: form.timeline_end || null,
            budget_range: form.budget_range || null,
        });
        setShowNew(false);
        setForm({ name: "", type: "", brief_text: "", timeline_start: "", timeline_end: "", budget_range: "" });
        setCreating(false);
        loadCampaigns();
    }

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="skeleton h-10 w-48 rounded-lg" />
                {[1, 2, 3].map((i) => (
                    <div key={i} className="skeleton h-24 rounded-xl" />
                ))}
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-display-md text-[#111111]">Campaigns</h1>
                <Button onClick={() => setShowNew(true)}>
                    <Plus size={16} />
                    New Campaign
                </Button>
            </div>

            {campaigns.length === 0 ? (
                <EmptyState
                    icon={Camera}
                    title="No campaigns yet"
                    description="Create your first campaign to start production"
                    actionLabel="+ New Campaign"
                    onAction={() => setShowNew(true)}
                />
            ) : (
                <div className="space-y-3">
                    {campaigns.map((campaign) => (
                        <Card key={campaign.id} interactive>
                            <Link
                                href={`/brands/${brandId}/campaigns/${campaign.id}`}
                                className="block"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="flex items-center gap-3">
                                            <h3 className="text-heading-sm text-[#111111]">
                                                {campaign.name}
                                            </h3>
                                            {campaign.type && (
                                                <span className="px-2 py-0.5 rounded-full bg-[#f5f5f5] text-[11px] text-[#555555] uppercase tracking-[0.04em]"
                                                    style={{ fontFamily: "var(--font-dm-mono), ui-monospace, monospace" }}
                                                >
                                                    {campaign.type.replace("_", " ")}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-3 mt-2">
                                            <Badge status={campaign.status} />
                                            {campaign.timeline_start && (
                                                <span className="text-mono text-[#999999]">
                                                    {formatDate(campaign.timeline_start)}
                                                    {campaign.timeline_end && ` → ${formatDate(campaign.timeline_end)}`}
                                                </span>
                                            )}
                                            <span className="text-mono text-[#999999]">
                                                {Array.isArray(campaign.submission_rounds)
                                                    ? `${campaign.submission_rounds.length} rounds`
                                                    : "0 rounds"}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        </Card>
                    ))}
                </div>
            )}

            <Modal open={showNew} onClose={() => setShowNew(false)} title="New Campaign">
                <form onSubmit={handleCreate} className="space-y-4">
                    <Input
                        label="Campaign Name"
                        placeholder="e.g. SS26 Editorial Shoot"
                        value={form.name}
                        onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                        required
                    />
                    <Select
                        label="Campaign Type"
                        options={[
                            { value: "editorial", label: "Editorial" },
                            { value: "lookbook", label: "Lookbook" },
                            { value: "product", label: "Product" },
                            { value: "ad_creative", label: "Ad Creative" },
                        ]}
                        value={form.type}
                        onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                    />
                    <Textarea
                        label="Brief"
                        placeholder="Describe the campaign brief…"
                        rows={4}
                        value={form.brief_text}
                        onChange={(e) => setForm((p) => ({ ...p, brief_text: e.target.value }))}
                    />
                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="Start Date"
                            type="date"
                            value={form.timeline_start}
                            onChange={(e) => setForm((p) => ({ ...p, timeline_start: e.target.value }))}
                        />
                        <Input
                            label="End Date"
                            type="date"
                            value={form.timeline_end}
                            onChange={(e) => setForm((p) => ({ ...p, timeline_end: e.target.value }))}
                        />
                    </div>
                    <Input
                        label="Budget Range"
                        placeholder="e.g. £5k–£10k"
                        value={form.budget_range}
                        onChange={(e) => setForm((p) => ({ ...p, budget_range: e.target.value }))}
                    />
                    <div className="flex justify-end gap-3 pt-2">
                        <Button variant="secondary" type="button" onClick={() => setShowNew(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={creating}>
                            {creating ? "Creating…" : "Create Campaign"}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
