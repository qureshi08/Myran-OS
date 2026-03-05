"use client";

import React, { useEffect, useState, useCallback, use } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Input";
import { SectionLabel } from "@/components/ui/SectionLabel";
import {
    Upload,
    Image as ImageIcon,
    Send,
    Check,
    RotateCcw,
    X,
    MessageSquare,
} from "lucide-react";
import { formatDate, formatRelativeDate } from "@/lib/utils";
import { useDropzone } from "react-dropzone";
import toast from "react-hot-toast";
import type { SubmissionRound, Asset, Campaign } from "@/types/database";

export default function RoundDetailPage({
    params,
}: {
    params: Promise<{
        brandId: string;
        campaignId: string;
        roundId: string;
    }>;
}) {
    const { brandId, campaignId, roundId } = use(params);
    const [round, setRound] = useState<SubmissionRound | null>(null);
    const [campaign, setCampaign] = useState<Campaign | null>(null);
    const [assets, setAssets] = useState<Asset[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
    const [showFeedback, setShowFeedback] = useState(false);
    const [feedback, setFeedback] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const supabase = createClient();

    useEffect(() => {
        loadData();
    }, [roundId]);

    async function loadData() {
        setLoading(true);
        const [roundRes, campRes, assetsRes] = await Promise.all([
            supabase.from("submission_rounds").select("*").eq("id", roundId).single(),
            supabase.from("campaigns").select("*").eq("id", campaignId).single(),
            supabase.from("assets").select("*").eq("round_id", roundId).order("sort_order", { ascending: true }),
        ]);
        setRound(roundRes.data);
        setCampaign(campRes.data);
        setAssets(assetsRes.data || []);
        setLoading(false);
    }

    const onDrop = useCallback(
        async (acceptedFiles: File[]) => {
            if (acceptedFiles.length === 0) return;
            setUploading(true);
            setUploadProgress(0);

            for (let i = 0; i < acceptedFiles.length; i++) {
                const file = acceptedFiles[i];
                const fileExt = file.name.split(".").pop();
                const filePath = `${brandId}/${campaignId}/${roundId}/${crypto.randomUUID()}.${fileExt}`;

                const { error: uploadError } = await supabase.storage
                    .from("assets")
                    .upload(filePath, file);

                if (!uploadError) {
                    const { data: urlData } = supabase.storage
                        .from("assets")
                        .getPublicUrl(filePath);

                    await supabase.from("assets").insert({
                        round_id: roundId,
                        file_url: urlData.publicUrl,
                        file_name: file.name,
                        file_type: file.type.startsWith("image") ? "image" : file.type.startsWith("video") ? "video" : "document",
                        file_format: fileExt,
                        file_size_kb: Math.round(file.size / 1024),
                        sort_order: assets.length + i,
                    });
                }

                setUploadProgress(Math.round(((i + 1) / acceptedFiles.length) * 100));
            }

            setUploading(false);
            loadData();
            toast.success(`${acceptedFiles.length} assets uploaded`);
        },
        [brandId, campaignId, roundId, assets.length, supabase]
    );

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            "image/*": [".jpg", ".jpeg", ".png", ".webp"],
            "video/*": [".mp4", ".mov"],
            "application/pdf": [".pdf"],
        },
    });

    async function handleSubmitToClient() {
        setSubmitting(true);
        await supabase
            .from("submission_rounds")
            .update({
                status: "submitted",
                submitted_at: new Date().toISOString(),
            })
            .eq("id", roundId);
        toast.success("Round submitted to client");
        setSubmitting(false);
        loadData();
    }

    async function handleApprove() {
        const { data: user } = await supabase.auth.getUser();
        await supabase
            .from("submission_rounds")
            .update({
                status: "approved",
                approved_at: new Date().toISOString(),
                approved_by: user.user?.id,
            })
            .eq("id", roundId);
        toast.success("Round approved. We'll take it from here.");
        loadData();
    }

    async function handleRequestRevisions() {
        if (!feedback.trim()) {
            toast.error("Please provide feedback");
            return;
        }
        await supabase
            .from("submission_rounds")
            .update({
                status: "revisions_requested",
                client_feedback: feedback,
            })
            .eq("id", roundId);
        setShowFeedback(false);
        setFeedback("");
        toast.success("Revision request submitted");
        loadData();
    }

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="skeleton h-10 w-48 rounded-lg" />
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className="skeleton aspect-[3/4] rounded-lg" />
                    ))}
                </div>
            </div>
        );
    }

    if (!round || !campaign) return null;

    const isStudio = true; // TODO: determine from user role
    const canUpload = isStudio && ["in_production", "revisions_requested"].includes(round.status);
    const canSubmit = isStudio && round.status === "in_production" && assets.length > 0;
    const canReview = !isStudio && ["submitted", "in_client_review"].includes(round.status);

    return (
        <div className="animate-fade-in">
            {/* Header */}
            <div className="flex items-start justify-between mb-6">
                <div>
                    <p className="text-label mb-1">{campaign.name}</p>
                    <h1 className="text-display-md text-[#111111]">
                        Round {round.round_number}
                    </h1>
                    <div className="flex items-center gap-3 mt-2">
                        <Badge status={round.status} />
                        <span className="text-mono text-[#999999]">
                            {assets.length} assets
                        </span>
                        {round.submitted_at && (
                            <span className="text-mono text-[#999999]">
                                Submitted {formatDate(round.submitted_at)}
                            </span>
                        )}
                    </div>
                </div>
                <div className="flex gap-2">
                    {canSubmit && (
                        <Button onClick={handleSubmitToClient} disabled={submitting}>
                            <Send size={14} />
                            {submitting ? "Submitting…" : "Submit to Client"}
                        </Button>
                    )}
                    {canReview && (
                        <>
                            <Button variant="gold" onClick={handleApprove}>
                                <Check size={14} />
                                Approve
                            </Button>
                            <Button variant="secondary" onClick={() => setShowFeedback(true)}>
                                <RotateCcw size={14} />
                                Request Revisions
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {/* Upload zone */}
            {canUpload && (
                <div className="mb-8">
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
                                : "Drag & drop assets here, or click to select"}
                        </p>
                        <p className="text-body-sm text-[#999999] mt-1">
                            JPG, PNG, WebP, MP4, MOV, PDF
                        </p>
                    </div>
                    {uploading && (
                        <div className="mt-3">
                            <div className="w-full bg-[#E8E8E8] rounded-full h-1.5">
                                <div
                                    className="bg-[#C9A96E] h-1.5 rounded-full transition-all duration-300"
                                    style={{ width: `${uploadProgress}%` }}
                                />
                            </div>
                            <p className="text-mono text-[#999999] text-center mt-1">
                                Uploading… {uploadProgress}%
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* Asset Gallery */}
            {assets.length === 0 ? (
                <EmptyState
                    icon={ImageIcon}
                    title="No assets yet"
                    description="Upload assets to this submission round"
                />
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {assets.map((asset, i) => (
                        <div
                            key={asset.id}
                            className="group relative bg-[#F0F0F0] rounded-lg overflow-hidden cursor-pointer transition-all duration-150 hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:scale-[1.01]"
                            style={{
                                aspectRatio: "3/4",
                                animationDelay: `${i * 40}ms`,
                            }}
                            onClick={() => setSelectedAsset(asset)}
                        >
                            {asset.file_type === "image" ? (
                                <img
                                    src={asset.file_url}
                                    alt={asset.file_name || `Asset ${i + 1}`}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <ImageIcon size={32} className="text-[#999999]" />
                                </div>
                            )}
                            {/* Status overlay */}
                            <div className="absolute bottom-2 left-2">
                                <Badge status={asset.approval_status} />
                            </div>
                            {/* File name overlay */}
                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3 pt-8 opacity-0 group-hover:opacity-100 transition-opacity">
                                <p className="text-[11px] text-white truncate" style={{ fontFamily: "var(--font-dm-mono), ui-monospace, monospace" }}>
                                    {asset.file_name}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Feedback Panel (if feedback exists) */}
            {round.client_feedback && (
                <div className="mt-8">
                    <SectionLabel>Client Feedback</SectionLabel>
                    <div className="bg-[#F5ECD8] rounded-xl p-6">
                        <div className="flex items-start gap-3">
                            <MessageSquare size={18} className="text-[#C9A96E] mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="text-body-md text-[#111111] whitespace-pre-wrap">
                                    {round.client_feedback}
                                </p>
                                <p className="text-mono text-[#999999] mt-3">
                                    {round.updated_at && formatRelativeDate(round.updated_at)}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Asset Lightbox */}
            <Modal
                open={!!selectedAsset}
                onClose={() => setSelectedAsset(null)}
                maxWidth="max-w-4xl"
            >
                {selectedAsset && (
                    <div>
                        {selectedAsset.file_type === "image" ? (
                            <img
                                src={selectedAsset.file_url}
                                alt={selectedAsset.file_name || "Asset"}
                                className="w-full rounded-lg"
                            />
                        ) : (
                            <div className="w-full aspect-video bg-[#F0F0F0] rounded-lg flex items-center justify-center">
                                <ImageIcon size={48} className="text-[#999999]" />
                            </div>
                        )}
                        <div className="mt-4 flex items-center justify-between">
                            <div>
                                <p className="text-heading-sm text-[#111111]">
                                    {selectedAsset.file_name}
                                </p>
                                <p className="text-mono text-[#999999] mt-1">
                                    {selectedAsset.file_format?.toUpperCase()} ·{" "}
                                    {selectedAsset.file_size_kb
                                        ? `${(selectedAsset.file_size_kb / 1024).toFixed(1)} MB`
                                        : "—"}
                                </p>
                            </div>
                            <Badge status={selectedAsset.approval_status} />
                        </div>
                    </div>
                )}
            </Modal>

            {/* Revision Request Modal */}
            <Modal
                open={showFeedback}
                onClose={() => setShowFeedback(false)}
                title="Request Revisions"
            >
                <div className="space-y-4">
                    <Textarea
                        label="Overall Feedback"
                        placeholder="Describe what changes you'd like to see…"
                        rows={6}
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                    />
                    <div className="flex justify-end gap-3">
                        <Button
                            variant="secondary"
                            onClick={() => setShowFeedback(false)}
                        >
                            Cancel
                        </Button>
                        <Button onClick={handleRequestRevisions}>
                            Submit Feedback
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
