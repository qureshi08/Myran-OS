"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select, Textarea } from "@/components/ui/Input";
import {
    Building2,
    TrendingUp,
    AlertTriangle,
    Camera,
    Plus,
    ArrowRight,
    Calendar,
    ExternalLink,
} from "lucide-react";
import { formatDate, formatRelativeDate } from "@/lib/utils";
import type { Brand, Campaign, Task, SubmissionRound } from "@/types/database";

interface StatCardProps {
    icon: React.ReactNode;
    label: string;
    value: number | string;
    color: string;
}

function StatCard({ icon, label, value, color }: StatCardProps) {
    return (
        <Card className="flex items-center gap-4">
            <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: color + "15", color }}
            >
                {icon}
            </div>
            <div>
                <p
                    className="text-[24px] font-semibold text-[#111111] leading-none"
                    style={{ fontFamily: "var(--font-dm-sans), system-ui, sans-serif" }}
                >
                    {value}
                </p>
                <p className="text-label mt-1">{label}</p>
            </div>
        </Card>
    );
}

export default function StudioDashboard() {
    const [brands, setBrands] = useState<Brand[]>([]);
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [rounds, setRounds] = useState<(SubmissionRound & { campaign?: Campaign & { brand?: Brand } })[]>([]);
    const [tasks, setTasks] = useState<(Task & { brand?: Brand })[]>([]);
    const [loading, setLoading] = useState(true);
    const [showNewBrand, setShowNewBrand] = useState(false);
    const supabase = createClient();

    // New brand form
    const [newBrand, setNewBrand] = useState({
        name: "",
        region: "",
        budget_tier: "",
        contact_name: "",
        contact_email: "",
        notes: "",
    });
    const [creating, setCreating] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        setLoading(true);

        const [brandsRes, campaignsRes, roundsRes, tasksRes] = await Promise.all([
            supabase.from("brands").select("*").order("created_at", { ascending: false }),
            supabase.from("campaigns").select("*, brands(name)").eq("status", "in_production"),
            supabase
                .from("submission_rounds")
                .select("*, campaigns(*, brands(name, id))")
                .in("status", ["in_production", "submitted", "in_client_review", "revisions_requested"])
                .order("created_at", { ascending: false }),
            supabase
                .from("tasks")
                .select("*, brands(name)")
                .eq("status", "open")
                .not("due_date", "is", null)
                .lt("due_date", new Date().toISOString())
                .order("due_date", { ascending: true }),
        ]);

        setBrands(brandsRes.data || []);
        setCampaigns(campaignsRes.data || []);
        setRounds(roundsRes.data || []);
        setTasks(tasksRes.data || []);
        setLoading(false);
    }

    async function handleCreateBrand(e: React.FormEvent) {
        e.preventDefault();
        setCreating(true);

        const { data: user } = await supabase.auth.getUser();
        if (!user.user) return;

        const { data, error } = await supabase
            .from("brands")
            .insert({
                ...newBrand,
                account_manager: user.user.id,
            })
            .select()
            .single();

        if (!error && data) {
            // Add creator as studio_admin member
            await supabase.from("brand_members").insert({
                brand_id: data.id,
                user_id: user.user.id,
                role: "studio_admin",
            });

            // Auto-generate onboarding tasks
            const onboardingTasks = [
                "Send brand guidelines",
                "Upload product images",
                "Complete mood board",
                "Confirm campaign brief",
                "Schedule kick-off call",
            ];
            await supabase.from("tasks").insert(
                onboardingTasks.map((title, i) => ({
                    brand_id: data.id,
                    title,
                    owner: i < 3 ? "client" : "studio",
                    priority: "normal",
                    status: "open",
                    is_internal: false,
                }))
            );

            setShowNewBrand(false);
            setNewBrand({ name: "", region: "", budget_tier: "", contact_name: "", contact_email: "", notes: "" });
            loadData();
        }
        setCreating(false);
    }

    const activeBrands = brands.filter((b) => !["completed", "paused"].includes(b.status));
    const openRounds = rounds.length;
    const overdueTasks = tasks.length;
    const inProduction = campaigns.length;

    // Group rounds by status for pipeline
    const pipelineColumns = ["in_production", "submitted", "in_client_review", "revisions_requested"];

    if (loading) {
        return (
            <div className="max-w-[1200px] mx-auto px-6 md:px-12 py-10">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="skeleton h-20 rounded-xl" />
                    ))}
                </div>
                <div className="skeleton h-64 rounded-xl mb-6" />
                <div className="skeleton h-48 rounded-xl" />
            </div>
        );
    }

    return (
        <div className="max-w-[1200px] mx-auto px-6 md:px-12 py-8 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1
                        className="text-display-lg text-[#111111]"
                    >
                        Studio Dashboard
                    </h1>
                    <p className="text-body-md text-[#999999] mt-1">
                        Command centre across all client brands
                    </p>
                </div>
                <Button onClick={() => setShowNewBrand(true)}>
                    <Plus size={16} />
                    New Brand
                </Button>
            </div>

            {/* Stat cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
                <StatCard
                    icon={<Building2 size={20} />}
                    label="Active Brands"
                    value={activeBrands.length}
                    color="#2E7D32"
                />
                <StatCard
                    icon={<TrendingUp size={20} />}
                    label="Open Rounds"
                    value={openRounds}
                    color="#1565C0"
                />
                <StatCard
                    icon={<AlertTriangle size={20} />}
                    label="Overdue Tasks"
                    value={overdueTasks}
                    color="#E65100"
                />
                <StatCard
                    icon={<Camera size={20} />}
                    label="In Production"
                    value={inProduction}
                    color="#6A1B9A"
                />
            </div>

            {/* Submission Pipeline */}
            <div className="mb-10">
                <SectionLabel>Submission Pipeline</SectionLabel>
                {rounds.length === 0 ? (
                    <Card className="py-8">
                        <p className="text-center text-[13px] text-[#999999]">
                            No open submission rounds
                        </p>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {pipelineColumns.map((col) => {
                            const colRounds = rounds.filter((r) => r.status === col);
                            return (
                                <div key={col} className="space-y-3">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Badge status={col} />
                                        <span className="text-mono text-[#999999]">
                                            {colRounds.length}
                                        </span>
                                    </div>
                                    {colRounds.map((round) => (
                                        <Card key={round.id} interactive className="p-4">
                                            <Link
                                                href={`/brands/${round.campaign?.brand?.id}/campaigns/${round.campaign_id}/rounds/${round.id}`}
                                                className="block"
                                            >
                                                <p className="text-body-sm font-medium text-[#111111] truncate">
                                                    {round.campaign?.brand?.name}
                                                </p>
                                                <p className="text-body-sm text-[#555555] truncate">
                                                    {round.campaign?.name}
                                                </p>
                                                <div className="flex items-center gap-2 mt-2">
                                                    <span className="text-mono text-[#999999]">
                                                        Round {round.round_number}
                                                    </span>
                                                    {round.submitted_at && (
                                                        <span className="text-mono text-[#999999]">
                                                            · {formatRelativeDate(round.submitted_at)}
                                                        </span>
                                                    )}
                                                </div>
                                            </Link>
                                        </Card>
                                    ))}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Brand List */}
            <div className="mb-10">
                <SectionLabel>All Brands</SectionLabel>
                {brands.length === 0 ? (
                    <EmptyState
                        icon={Building2}
                        title="No brands yet"
                        description="Create your first brand workspace to get started"
                        actionLabel="+ New Brand"
                        onAction={() => setShowNewBrand(true)}
                    />
                ) : (
                    <Card className="p-0 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-[#0F0F0F] text-white text-[12px] font-semibold uppercase tracking-[0.06em]"
                                        style={{ fontFamily: "var(--font-dm-sans), system-ui, sans-serif" }}
                                    >
                                        <th className="text-left px-4 py-3">Brand</th>
                                        <th className="text-left px-4 py-3">Status</th>
                                        <th className="text-left px-4 py-3">Region</th>
                                        <th className="text-left px-4 py-3">Contact</th>
                                        <th className="text-left px-4 py-3">Created</th>
                                        <th className="text-left px-4 py-3"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {brands.map((brand, i) => (
                                        <tr
                                            key={brand.id}
                                            className={`border-b border-[#E8E8E8] hover:bg-[#F5ECD8]/30 transition-colors ${i % 2 === 1 ? "bg-[#FAFAF8]" : ""
                                                }`}
                                        >
                                            <td className="px-4 py-3">
                                                <Link
                                                    href={`/brands/${brand.id}`}
                                                    className="text-[14px] font-medium text-[#111111] hover:text-[#C9A96E] transition-colors"
                                                >
                                                    {brand.name}
                                                </Link>
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge status={brand.status} />
                                            </td>
                                            <td className="px-4 py-3 text-mono text-[#555555]">
                                                {brand.region || "—"}
                                            </td>
                                            <td className="px-4 py-3 text-body-sm text-[#555555]">
                                                {brand.contact_name || "—"}
                                            </td>
                                            <td className="px-4 py-3 text-mono text-[#999999]">
                                                {formatDate(brand.created_at)}
                                            </td>
                                            <td className="px-4 py-3">
                                                <Link href={`/brands/${brand.id}`}>
                                                    <ArrowRight
                                                        size={16}
                                                        className="text-[#999999] hover:text-[#C9A96E] transition-colors"
                                                    />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                )}
            </div>

            {/* Overdue Tasks */}
            {tasks.length > 0 && (
                <div className="mb-10">
                    <SectionLabel>Overdue Tasks</SectionLabel>
                    <div className="space-y-2">
                        {tasks.slice(0, 10).map((task) => (
                            <Card key={task.id} className="p-4 flex items-center justify-between">
                                <div>
                                    <p className="text-body-md font-medium text-[#111111]">
                                        {task.title}
                                    </p>
                                    <p className="text-mono text-[#999999] mt-1">
                                        {(task as unknown as { brands?: { name: string } }).brands?.name} ·{" "}
                                        Due {task.due_date ? formatDate(task.due_date) : "—"}
                                    </p>
                                </div>
                                <Badge status="overdue" />
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {/* New Brand Modal */}
            <Modal
                open={showNewBrand}
                onClose={() => setShowNewBrand(false)}
                title="Create New Brand"
            >
                <form onSubmit={handleCreateBrand} className="space-y-4">
                    <Input
                        label="Brand Name"
                        placeholder="e.g. Maison Pierre"
                        value={newBrand.name}
                        onChange={(e) =>
                            setNewBrand((p) => ({ ...p, name: e.target.value }))
                        }
                        required
                    />
                    <div className="grid grid-cols-2 gap-4">
                        <Select
                            label="Region"
                            options={[
                                { value: "UK", label: "United Kingdom" },
                                { value: "EU", label: "Europe" },
                                { value: "US", label: "United States" },
                                { value: "APAC", label: "Asia Pacific" },
                                { value: "MENA", label: "Middle East" },
                            ]}
                            value={newBrand.region}
                            onChange={(e) =>
                                setNewBrand((p) => ({ ...p, region: e.target.value }))
                            }
                        />
                        <Select
                            label="Budget Tier"
                            options={[
                                { value: "starter", label: "Starter" },
                                { value: "growth", label: "Growth" },
                                { value: "premium", label: "Premium" },
                                { value: "enterprise", label: "Enterprise" },
                            ]}
                            value={newBrand.budget_tier}
                            onChange={(e) =>
                                setNewBrand((p) => ({ ...p, budget_tier: e.target.value }))
                            }
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="Contact Name"
                            placeholder="Brand founder / CD"
                            value={newBrand.contact_name}
                            onChange={(e) =>
                                setNewBrand((p) => ({ ...p, contact_name: e.target.value }))
                            }
                        />
                        <Input
                            label="Contact Email"
                            type="email"
                            placeholder="contact@brand.com"
                            value={newBrand.contact_email}
                            onChange={(e) =>
                                setNewBrand((p) => ({ ...p, contact_email: e.target.value }))
                            }
                        />
                    </div>
                    <Textarea
                        label="Notes"
                        placeholder="Internal notes about this brand…"
                        rows={3}
                        value={newBrand.notes}
                        onChange={(e) =>
                            setNewBrand((p) => ({ ...p, notes: e.target.value }))
                        }
                    />
                    <div className="flex justify-end gap-3 pt-2">
                        <Button
                            variant="secondary"
                            type="button"
                            onClick={() => setShowNewBrand(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={creating}>
                            {creating ? "Creating…" : "Create Brand"}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
