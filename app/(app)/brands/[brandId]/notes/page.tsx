"use client";

import React, { useEffect, useState, use } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Textarea } from "@/components/ui/Input";
import { SectionLabel } from "@/components/ui/SectionLabel";
import {
    MessageSquare,
    Pin,
    Reply,
    Lock,
    Globe,
    Send,
    User,
} from "lucide-react";
import { formatRelativeDate } from "@/lib/utils";
import toast from "react-hot-toast";
import type { Note } from "@/types/database";

export default function NotesPage({
    params,
}: {
    params: Promise<{ brandId: string }>;
}) {
    const { brandId } = use(params);
    const [notes, setNotes] = useState<Note[]>([]);
    const [loading, setLoading] = useState(true);
    const [body, setBody] = useState("");
    const [noteType, setNoteType] = useState<"internal" | "client_facing">(
        "client_facing"
    );
    const [posting, setPosting] = useState(false);
    const [replyTo, setReplyTo] = useState<string | null>(null);
    const [replyBody, setReplyBody] = useState("");
    const supabase = createClient();

    useEffect(() => {
        loadNotes();
    }, [brandId]);

    async function loadNotes() {
        setLoading(true);
        const { data } = await supabase
            .from("notes")
            .select("*")
            .eq("brand_id", brandId)
            .is("parent_id", null)
            .order("is_pinned", { ascending: false })
            .order("created_at", { ascending: false });

        // Load replies for each note
        if (data && data.length > 0) {
            const noteIds = data.map((n: Note) => n.id);
            const { data: replies } = await supabase
                .from("notes")
                .select("*")
                .in("parent_id", noteIds)
                .order("created_at", { ascending: true });

            const notesWithReplies = data.map((note: Note) => ({
                ...note,
                replies: (replies || []).filter((r: Note) => r.parent_id === note.id),
            }));
            setNotes(notesWithReplies);
        } else {
            setNotes([]);
        }
        setLoading(false);
    }

    async function handlePost(e: React.FormEvent) {
        e.preventDefault();
        if (!body.trim()) return;
        setPosting(true);

        const { data: user } = await supabase.auth.getUser();
        await supabase.from("notes").insert({
            brand_id: brandId,
            author_id: user.user?.id,
            body: body.trim(),
            type: noteType,
        });

        setBody("");
        setPosting(false);
        loadNotes();
        toast.success("Note posted");
    }

    async function handleReply(parentId: string) {
        if (!replyBody.trim()) return;
        const { data: user } = await supabase.auth.getUser();
        await supabase.from("notes").insert({
            brand_id: brandId,
            author_id: user.user?.id,
            body: replyBody.trim(),
            type: "client_facing",
            parent_id: parentId,
        });
        setReplyTo(null);
        setReplyBody("");
        loadNotes();
    }

    async function handlePin(noteId: string, currentlyPinned: boolean) {
        await supabase
            .from("notes")
            .update({ is_pinned: !currentlyPinned })
            .eq("id", noteId);
        loadNotes();
    }

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="skeleton h-10 w-32 rounded-lg" />
                <div className="skeleton h-32 rounded-xl" />
                {[1, 2, 3].map((i) => (
                    <div key={i} className="skeleton h-24 rounded-xl" />
                ))}
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            <h1 className="text-display-md text-[#111111] mb-6">Notes</h1>

            {/* Compose */}
            <Card className="mb-8">
                <form onSubmit={handlePost}>
                    <Textarea
                        placeholder="Write a note…"
                        rows={3}
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                    />
                    <div className="flex items-center justify-between mt-3">
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setNoteType("client_facing")}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${noteType === "client_facing"
                                        ? "bg-[#0F0F0F] text-white"
                                        : "bg-white border border-[#E8E8E8] text-[#555555]"
                                    }`}
                            >
                                <Globe size={12} />
                                Client-Facing
                            </button>
                            <button
                                type="button"
                                onClick={() => setNoteType("internal")}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${noteType === "internal"
                                        ? "bg-[#555555] text-white"
                                        : "bg-white border border-[#E8E8E8] text-[#555555]"
                                    }`}
                            >
                                <Lock size={12} />
                                Internal
                            </button>
                        </div>
                        <Button type="submit" size="sm" disabled={posting || !body.trim()}>
                            <Send size={14} />
                            {posting ? "Posting…" : "Post"}
                        </Button>
                    </div>
                </form>
            </Card>

            {/* Notes Feed */}
            {notes.length === 0 ? (
                <EmptyState
                    icon={MessageSquare}
                    title="No notes yet"
                    description="Post your first note to start a conversation"
                />
            ) : (
                <div className="space-y-4">
                    {notes.map((note) => (
                        <Card
                            key={note.id}
                            className={`${note.is_pinned
                                    ? "border-l-4 border-l-[#C9A96E]"
                                    : note.type === "internal"
                                        ? "bg-[#f8f8f8] border-l-4 border-l-[#999999]"
                                        : ""
                                }`}
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-7 h-7 rounded-full bg-[#E8E8E8] flex items-center justify-center">
                                        <User size={14} className="text-[#999999]" />
                                    </div>
                                    <span className="text-body-sm font-medium text-[#111111]">
                                        Author
                                    </span>
                                    <span className="text-mono text-[#999999]">
                                        {formatRelativeDate(note.created_at)}
                                    </span>
                                    {note.type === "internal" && (
                                        <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#f0f0f0] text-[10px] text-[#999999] uppercase tracking-wider">
                                            <Lock size={10} />
                                            Internal
                                        </span>
                                    )}
                                    {note.is_pinned && (
                                        <Pin size={12} className="text-[#C9A96E]" />
                                    )}
                                </div>
                                <div className="flex gap-1">
                                    <button
                                        onClick={() => handlePin(note.id, note.is_pinned)}
                                        className="p-1.5 rounded text-[#999999] hover:text-[#C9A96E] transition-colors cursor-pointer"
                                        aria-label={note.is_pinned ? "Unpin" : "Pin"}
                                    >
                                        <Pin size={14} />
                                    </button>
                                </div>
                            </div>

                            {/* Body */}
                            <p className="text-body-md text-[#111111] whitespace-pre-wrap">
                                {note.body}
                            </p>

                            {/* Replies */}
                            {note.replies && note.replies.length > 0 && (
                                <div className="mt-4 pl-6 border-l-2 border-[#E8E8E8] space-y-3">
                                    {note.replies.map((reply) => (
                                        <div key={reply.id}>
                                            <div className="flex items-center gap-2 mb-1">
                                                <div className="w-5 h-5 rounded-full bg-[#E8E8E8] flex items-center justify-center">
                                                    <User size={10} className="text-[#999999]" />
                                                </div>
                                                <span className="text-body-sm font-medium text-[#555555]">
                                                    Reply
                                                </span>
                                                <span className="text-mono text-[#999999]">
                                                    {formatRelativeDate(reply.created_at)}
                                                </span>
                                            </div>
                                            <p className="text-body-sm text-[#555555] ml-7">
                                                {reply.body}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Reply button */}
                            {note.type === "client_facing" && (
                                <div className="mt-3">
                                    {replyTo === note.id ? (
                                        <div className="flex gap-2">
                                            <input
                                                className="flex-1 h-9 rounded-lg border border-[#E8E8E8] px-3 text-[13px] outline-none focus:border-[#0F0F0F]"
                                                placeholder="Write a reply…"
                                                value={replyBody}
                                                onChange={(e) => setReplyBody(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter" && !e.shiftKey) {
                                                        e.preventDefault();
                                                        handleReply(note.id);
                                                    }
                                                }}
                                                style={{
                                                    fontFamily:
                                                        "var(--font-dm-sans), system-ui, sans-serif",
                                                }}
                                            />
                                            <Button
                                                size="sm"
                                                onClick={() => handleReply(note.id)}
                                                disabled={!replyBody.trim()}
                                            >
                                                <Send size={12} />
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => {
                                                    setReplyTo(null);
                                                    setReplyBody("");
                                                }}
                                            >
                                                Cancel
                                            </Button>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => setReplyTo(note.id)}
                                            className="flex items-center gap-1 text-body-sm text-[#999999] hover:text-[#C9A96E] transition-colors cursor-pointer"
                                        >
                                            <Reply size={14} />
                                            Reply
                                        </button>
                                    )}
                                </div>
                            )}
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
