"use client";

import React, { useEffect, useState, use } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Shirt, Plus, Search } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Collection, Garment } from "@/types/database";

export default function CollectionDetailPage({
    params,
}: {
    params: Promise<{ brandId: string; collectionId: string }>;
}) {
    const { brandId, collectionId } = use(params);
    const [collection, setCollection] = useState<Collection | null>(null);
    const [garments, setGarments] = useState<Garment[]>([]);
    const [loading, setLoading] = useState(true);
    const [showNew, setShowNew] = useState(false);
    const [creating, setCreating] = useState(false);
    const [search, setSearch] = useState("");
    const [filterCategory, setFilterCategory] = useState("");
    const [form, setForm] = useState({
        name: "",
        sku: "",
        category: "",
        colorways: "",
        fabric_notes: "",
    });
    const supabase = createClient();

    useEffect(() => {
        loadData();
    }, [collectionId]);

    async function loadData() {
        setLoading(true);
        const [colRes, garRes] = await Promise.all([
            supabase.from("collections").select("*").eq("id", collectionId).single(),
            supabase.from("garments").select("*").eq("collection_id", collectionId).order("created_at", { ascending: false }),
        ]);
        setCollection(colRes.data);
        setGarments(garRes.data || []);
        setLoading(false);
    }

    async function handleCreate(e: React.FormEvent) {
        e.preventDefault();
        setCreating(true);
        await supabase.from("garments").insert({
            collection_id: collectionId,
            name: form.name,
            sku: form.sku || null,
            category: form.category || null,
            colorways: form.colorways ? form.colorways.split(",").map((c) => c.trim()) : null,
            fabric_notes: form.fabric_notes || null,
        });
        setShowNew(false);
        setForm({ name: "", sku: "", category: "", colorways: "", fabric_notes: "" });
        setCreating(false);
        loadData();
    }

    const categories = [...new Set(garments.map((g) => g.category).filter(Boolean))];
    const filtered = garments.filter((g) => {
        const matchesSearch =
            !search ||
            g.name.toLowerCase().includes(search.toLowerCase()) ||
            g.sku?.toLowerCase().includes(search.toLowerCase());
        const matchesCategory = !filterCategory || g.category === filterCategory;
        return matchesSearch && matchesCategory;
    });

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="skeleton h-10 w-64 rounded-lg" />
                <div className="skeleton h-64 rounded-xl" />
            </div>
        );
    }

    if (!collection) return null;

    return (
        <div className="animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between mb-2">
                <div>
                    <h1 className="text-display-md text-[#111111]">{collection.name}</h1>
                    <div className="flex items-center gap-3 mt-1">
                        <Badge status={collection.status} />
                        <span className="text-mono text-[#999999]">
                            {collection.season} {collection.year}
                        </span>
                        {collection.launch_date && (
                            <span className="text-mono text-[#999999]">
                                · Launch {formatDate(collection.launch_date)}
                            </span>
                        )}
                    </div>
                </div>
                <Button onClick={() => setShowNew(true)}>
                    <Plus size={16} />
                    Add Garment
                </Button>
            </div>

            {collection.description && (
                <p className="text-body-md text-[#555555] mt-3 mb-6">
                    {collection.description}
                </p>
            )}

            {/* Search & Filter */}
            <div className="flex items-center gap-3 mb-6 mt-6">
                <div className="relative flex-1 max-w-sm">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999999]" />
                    <input
                        className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#E8E8E8] text-[14px] outline-none focus:border-[#0F0F0F] focus:ring-[3px] focus:ring-[rgba(201,169,110,0.25)]"
                        placeholder="Search garments…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{ fontFamily: "var(--font-dm-sans), system-ui, sans-serif" }}
                    />
                </div>
                {categories.length > 0 && (
                    <div className="flex gap-1">
                        <button
                            onClick={() => setFilterCategory("")}
                            className={`px-3 py-1.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${!filterCategory
                                    ? "bg-[#0F0F0F] text-white"
                                    : "bg-white border border-[#E8E8E8] text-[#555555] hover:border-[#0F0F0F]"
                                }`}
                        >
                            All
                        </button>
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setFilterCategory(cat || "")}
                                className={`px-3 py-1.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${filterCategory === cat
                                        ? "bg-[#0F0F0F] text-white"
                                        : "bg-white border border-[#E8E8E8] text-[#555555] hover:border-[#0F0F0F]"
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Garment Table */}
            {garments.length === 0 ? (
                <EmptyState
                    icon={Shirt}
                    title="No garments yet"
                    description="Add your first garment to this collection"
                    actionLabel="+ Add Garment"
                    onAction={() => setShowNew(true)}
                />
            ) : (
                <Card className="p-0 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr
                                    className="bg-[#0F0F0F] text-white text-[12px] font-semibold uppercase tracking-[0.06em]"
                                    style={{ fontFamily: "var(--font-dm-sans), system-ui, sans-serif" }}
                                >
                                    <th className="text-left px-4 py-3">Name</th>
                                    <th className="text-left px-4 py-3">SKU</th>
                                    <th className="text-left px-4 py-3">Category</th>
                                    <th className="text-left px-4 py-3">Colorways</th>
                                    <th className="text-left px-4 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((garment, i) => (
                                    <tr
                                        key={garment.id}
                                        className={`border-b border-[#E8E8E8] hover:bg-[#F5ECD8]/30 transition-colors ${i % 2 === 1 ? "bg-[#FAFAF8]" : ""
                                            }`}
                                    >
                                        <td className="px-4 py-3 text-[14px] font-medium text-[#111111]">
                                            {garment.name}
                                        </td>
                                        <td className="px-4 py-3 text-mono text-[#555555]">
                                            {garment.sku || "—"}
                                        </td>
                                        <td className="px-4 py-3 text-body-sm text-[#555555]">
                                            {garment.category || "—"}
                                        </td>
                                        <td className="px-4 py-3">
                                            {garment.colorways && garment.colorways.length > 0 ? (
                                                <div className="flex gap-1 flex-wrap">
                                                    {garment.colorways.map((c, j) => (
                                                        <span
                                                            key={j}
                                                            className="px-2 py-0.5 rounded-full bg-[#f5f5f5] text-[11px] text-[#555555]"
                                                        >
                                                            {c}
                                                        </span>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span className="text-mono text-[#999999]">—</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge status={garment.status} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}

            {/* New Garment Modal */}
            <Modal open={showNew} onClose={() => setShowNew(false)} title="Add Garment">
                <form onSubmit={handleCreate} className="space-y-4">
                    <Input
                        label="Garment Name"
                        placeholder="e.g. Oversized Blazer"
                        value={form.name}
                        onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                        required
                    />
                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="SKU"
                            placeholder="BLZ-001"
                            value={form.sku}
                            onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value }))}
                        />
                        <Select
                            label="Category"
                            options={[
                                { value: "Top", label: "Top" },
                                { value: "Bottom", label: "Bottom" },
                                { value: "Dress", label: "Dress" },
                                { value: "Outerwear", label: "Outerwear" },
                                { value: "Accessory", label: "Accessory" },
                                { value: "Other", label: "Other" },
                            ]}
                            value={form.category}
                            onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                        />
                    </div>
                    <Input
                        label="Colorways"
                        placeholder="Black, Ivory, Olive (comma-separated)"
                        value={form.colorways}
                        onChange={(e) => setForm((p) => ({ ...p, colorways: e.target.value }))}
                    />
                    <Textarea
                        label="Fabric Notes"
                        placeholder="e.g. 100% Italian wool, medium weight…"
                        rows={3}
                        value={form.fabric_notes}
                        onChange={(e) => setForm((p) => ({ ...p, fabric_notes: e.target.value }))}
                    />
                    <div className="flex justify-end gap-3 pt-2">
                        <Button variant="secondary" type="button" onClick={() => setShowNew(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={creating}>
                            {creating ? "Adding…" : "Add Garment"}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
