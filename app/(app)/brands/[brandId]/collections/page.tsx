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
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Layers, Plus, ArrowRight } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Collection } from "@/types/database";

export default function CollectionsPage({
    params,
}: {
    params: Promise<{ brandId: string }>;
}) {
    const { brandId } = use(params);
    const [collections, setCollections] = useState<(Collection & { garment_count?: number })[]>([]);
    const [loading, setLoading] = useState(true);
    const [showNew, setShowNew] = useState(false);
    const [creating, setCreating] = useState(false);
    const [form, setForm] = useState({
        name: "",
        season: "",
        year: "",
        launch_date: "",
        description: "",
    });
    const supabase = createClient();

    useEffect(() => {
        loadCollections();
    }, [brandId]);

    async function loadCollections() {
        setLoading(true);
        const { data } = await supabase
            .from("collections")
            .select("*, garments(id)")
            .eq("brand_id", brandId)
            .order("created_at", { ascending: false });

        const mapped = (data || []).map((c: Record<string, unknown>) => ({
            ...c,
            garment_count: Array.isArray(c.garments) ? c.garments.length : 0,
        })) as (Collection & { garment_count?: number })[];

        setCollections(mapped);
        setLoading(false);
    }

    async function handleCreate(e: React.FormEvent) {
        e.preventDefault();
        setCreating(true);
        await supabase.from("collections").insert({
            brand_id: brandId,
            name: form.name,
            season: form.season || null,
            year: form.year ? parseInt(form.year) : null,
            launch_date: form.launch_date || null,
            description: form.description || null,
        });
        setShowNew(false);
        setForm({ name: "", season: "", year: "", launch_date: "", description: "" });
        setCreating(false);
        loadCollections();
    }

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="skeleton h-10 w-48 rounded-lg" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="skeleton h-32 rounded-xl" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-display-md text-[#111111]">Collections</h1>
                <Button onClick={() => setShowNew(true)}>
                    <Plus size={16} />
                    New Collection
                </Button>
            </div>

            {collections.length === 0 ? (
                <EmptyState
                    icon={Layers}
                    title="No collections yet"
                    description="Add your first collection to start organising garments"
                    actionLabel="+ New Collection"
                    onAction={() => setShowNew(true)}
                />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {collections.map((col) => (
                        <Card key={col.id} interactive>
                            <Link href={`/brands/${brandId}/collections/${col.id}`} className="block">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h3 className="text-heading-sm text-[#111111]">
                                            {col.name}
                                        </h3>
                                        <p className="text-mono text-[#999999] mt-1">
                                            {col.season && `${col.season} `}
                                            {col.year && col.year}
                                            {!col.season && !col.year && "No season set"}
                                        </p>
                                    </div>
                                    <Badge status={col.status} />
                                </div>
                                <div className="flex items-center justify-between mt-4">
                                    <p className="text-body-sm text-[#555555]">
                                        {col.garment_count || 0} garments
                                    </p>
                                    {col.launch_date && (
                                        <p className="text-mono text-[#999999]">
                                            Launch: {formatDate(col.launch_date)}
                                        </p>
                                    )}
                                </div>
                            </Link>
                        </Card>
                    ))}
                </div>
            )}

            <Modal open={showNew} onClose={() => setShowNew(false)} title="New Collection">
                <form onSubmit={handleCreate} className="space-y-4">
                    <Input
                        label="Collection Name"
                        placeholder="e.g. SS26 Womenswear"
                        value={form.name}
                        onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                        required
                    />
                    <div className="grid grid-cols-2 gap-4">
                        <Select
                            label="Season"
                            options={[
                                { value: "SS26", label: "SS26" },
                                { value: "AW25", label: "AW25" },
                                { value: "SS25", label: "SS25" },
                                { value: "AW26", label: "AW26" },
                                { value: "Resort", label: "Resort" },
                                { value: "Pre-Fall", label: "Pre-Fall" },
                            ]}
                            value={form.season}
                            onChange={(e) => setForm((p) => ({ ...p, season: e.target.value }))}
                        />
                        <Input
                            label="Year"
                            type="number"
                            placeholder="2026"
                            value={form.year}
                            onChange={(e) => setForm((p) => ({ ...p, year: e.target.value }))}
                        />
                    </div>
                    <Input
                        label="Launch Date"
                        type="date"
                        value={form.launch_date}
                        onChange={(e) => setForm((p) => ({ ...p, launch_date: e.target.value }))}
                    />
                    <Textarea
                        label="Description"
                        placeholder="Brief description of this collection…"
                        rows={3}
                        value={form.description}
                        onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                    />
                    <div className="flex justify-end gap-3 pt-2">
                        <Button variant="secondary" type="button" onClick={() => setShowNew(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={creating}>
                            {creating ? "Creating…" : "Create Collection"}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
