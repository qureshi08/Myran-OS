"use client";

import React, { useEffect, useState, useCallback, use } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Input";
import { SectionLabel } from "@/components/ui/SectionLabel";
import {
    FolderOpen,
    Upload,
    Download,
    ChevronDown,
    ChevronRight,
    Star,
    FileImage,
    FileText,
    Palette,
    Image as ImageIcon,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import { useDropzone } from "react-dropzone";
import toast from "react-hot-toast";
import type { Resource, ResourceType } from "@/types/database";

const resourceTypes: { value: ResourceType; label: string; icon: React.ElementType }[] = [
    { value: "product_images", label: "Product Images", icon: ImageIcon },
    { value: "mood_board", label: "Mood Board", icon: Palette },
    { value: "brand_guidelines", label: "Brand Guidelines", icon: FileText },
    { value: "logo_files", label: "Logo Files", icon: Star },
    { value: "references", label: "Reference Images", icon: FileImage },
    { value: "colour_palettes", label: "Colour Palettes", icon: Palette },
    { value: "other", label: "Other", icon: FolderOpen },
];

export default function ResourcesPage({
    params,
}: {
    params: Promise<{ brandId: string }>;
}) {
    const { brandId } = use(params);
    const [resources, setResources] = useState<Resource[]>([]);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState<Set<string>>(new Set(["product_images", "mood_board"]));
    const [showUpload, setShowUpload] = useState(false);
    const [uploadType, setUploadType] = useState<ResourceType>("product_images");
    const [uploading, setUploading] = useState(false);
    const supabase = createClient();

    useEffect(() => {
        loadResources();
    }, [brandId]);

    async function loadResources() {
        setLoading(true);
        const { data } = await supabase
            .from("resources")
            .select("*")
            .eq("brand_id", brandId)
            .order("created_at", { ascending: false });
        setResources(data || []);
        setLoading(false);
    }

    const onDrop = useCallback(
        async (acceptedFiles: File[]) => {
            setUploading(true);
            const { data: user } = await supabase.auth.getUser();

            for (const file of acceptedFiles) {
                const fileExt = file.name.split(".").pop();
                const filePath = `${brandId}/${uploadType}/${crypto.randomUUID()}.${fileExt}`;

                const { error: uploadError } = await supabase.storage
                    .from("resources")
                    .upload(filePath, file);

                if (!uploadError) {
                    const { data: urlData } = supabase.storage
                        .from("resources")
                        .getPublicUrl(filePath);

                    await supabase.from("resources").insert({
                        brand_id: brandId,
                        type: uploadType,
                        file_url: urlData.publicUrl,
                        file_name: file.name,
                        uploaded_by: user.user?.id,
                    });
                }
            }

            setUploading(false);
            setShowUpload(false);
            loadResources();
            toast.success(`${acceptedFiles.length} resources uploaded`);
        },
        [brandId, uploadType, supabase]
    );

    const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

    async function handleMarkRequired(type: ResourceType) {
        // Find all resources of this type, mark as required
        await supabase
            .from("resources")
            .update({ required: true })
            .eq("brand_id", brandId)
            .eq("type", type);
        toast.success("Marked as required");
        loadResources();
    }

    const toggleSection = (type: string) => {
        setExpanded((prev) => {
            const next = new Set(prev);
            if (next.has(type)) next.delete(type);
            else next.add(type);
            return next;
        });
    };

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="skeleton h-10 w-48 rounded-lg" />
                {[1, 2, 3].map((i) => (
                    <div key={i} className="skeleton h-16 rounded-xl" />
                ))}
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-display-md text-[#111111]">Resources</h1>
                <Button onClick={() => setShowUpload(true)}>
                    <Upload size={16} />
                    Upload Resource
                </Button>
            </div>

            {resources.length === 0 ? (
                <EmptyState
                    icon={FolderOpen}
                    title="No resources yet"
                    description="Upload brand resources like mood boards, guidelines, and product images"
                    actionLabel="+ Upload Resource"
                    onAction={() => setShowUpload(true)}
                />
            ) : (
                <div className="space-y-3">
                    {resourceTypes.map(({ value, label, icon: Icon }) => {
                        const typeResources = resources.filter((r) => r.type === value);
                        const isExpanded = expanded.has(value);
                        const hasRequired = typeResources.some((r) => r.required);

                        return (
                            <Card key={value} className="p-0 overflow-hidden">
                                <button
                                    onClick={() => toggleSection(value)}
                                    className="w-full flex items-center justify-between px-5 py-4 hover:bg-[#FAFAF8] transition-colors cursor-pointer"
                                >
                                    <div className="flex items-center gap-3">
                                        <Icon size={18} className="text-[#999999]" />
                                        <span className="text-heading-sm text-[#111111]">
                                            {label}
                                        </span>
                                        <span className="text-mono text-[#999999]">
                                            {typeResources.length}
                                        </span>
                                        {hasRequired && (
                                            <span className="px-2 py-0.5 rounded-full bg-[#FFF8E1] text-[#F57F17] text-[10px] uppercase font-medium tracking-wider">
                                                Required
                                            </span>
                                        )}
                                    </div>
                                    {isExpanded ? (
                                        <ChevronDown size={16} className="text-[#999999]" />
                                    ) : (
                                        <ChevronRight size={16} className="text-[#999999]" />
                                    )}
                                </button>

                                {isExpanded && typeResources.length > 0 && (
                                    <div className="border-t border-[#E8E8E8] px-5 py-4">
                                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                                            {typeResources.map((resource) => (
                                                <div
                                                    key={resource.id}
                                                    className="border border-[#E8E8E8] rounded-lg p-3 hover:border-[#999999] transition-colors"
                                                >
                                                    {resource.file_url &&
                                                        (resource.file_name?.endsWith(".jpg") ||
                                                            resource.file_name?.endsWith(".png") ||
                                                            resource.file_name?.endsWith(".jpeg") ||
                                                            resource.file_name?.endsWith(".webp")) ? (
                                                        <div className="aspect-square bg-[#F0F0F0] rounded-md overflow-hidden mb-2">
                                                            <img
                                                                src={resource.file_url}
                                                                alt={resource.file_name || "Resource"}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        </div>
                                                    ) : (
                                                        <div className="aspect-square bg-[#F0F0F0] rounded-md mb-2 flex items-center justify-center">
                                                            <FileText size={24} className="text-[#999999]" />
                                                        </div>
                                                    )}
                                                    <p className="text-body-sm text-[#111111] truncate">
                                                        {resource.file_name || "Unnamed"}
                                                    </p>
                                                    <div className="flex items-center justify-between mt-1">
                                                        <span className="text-mono text-[#999999]">
                                                            v{resource.version} · {formatDate(resource.created_at)}
                                                        </span>
                                                        <a
                                                            href={resource.file_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="p-1 text-[#999999] hover:text-[#111111] transition-colors"
                                                        >
                                                            <Download size={14} />
                                                        </a>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </Card>
                        );
                    })}
                </div>
            )}

            {/* Upload Modal */}
            <Modal
                open={showUpload}
                onClose={() => setShowUpload(false)}
                title="Upload Resource"
            >
                <div className="space-y-4">
                    <Select
                        label="Resource Type"
                        options={resourceTypes.map((t) => ({
                            value: t.value,
                            label: t.label,
                        }))}
                        value={uploadType}
                        onChange={(e) => setUploadType(e.target.value as ResourceType)}
                    />
                    <div
                        {...getRootProps()}
                        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${isDragActive
                                ? "border-[#C9A96E] bg-[#F5ECD8]/50"
                                : "border-[#E8E8E8] hover:border-[#999999]"
                            }`}
                    >
                        <input {...getInputProps()} />
                        <Upload size={24} className="mx-auto mb-3 text-[#999999]" />
                        <p className="text-body-md text-[#555555]">
                            {isDragActive
                                ? "Drop files here…"
                                : "Drag & drop files here, or click to select"}
                        </p>
                    </div>
                    {uploading && (
                        <p className="text-mono text-[#999999] text-center">
                            Uploading…
                        </p>
                    )}
                </div>
            </Modal>
        </div>
    );
}
