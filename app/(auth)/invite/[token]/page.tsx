"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { use } from "react";

export default function InvitePage({
    params,
}: {
    params: Promise<{ token: string }>;
}) {
    const { token } = use(params);
    const [invite, setInvite] = useState<{
        brand_id: string;
        email: string;
        role: string;
        brand_name?: string;
    } | null>(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [name, setName] = useState("");
    const [password, setPassword] = useState("");
    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        async function validateToken() {
            // Check invite validity
            const { data, error: fetchError } = await supabase
                .from("invites")
                .select("*, brands(name)")
                .eq("token", token)
                .single();

            if (fetchError || !data) {
                setError("Invalid invitation link.");
                setLoading(false);
                return;
            }

            if (data.accepted) {
                setError("This invitation has already been used.");
                setLoading(false);
                return;
            }

            if (new Date(data.expires_at) < new Date()) {
                setError("This invitation has expired. Please contact the studio.");
                setLoading(false);
                return;
            }

            setInvite({
                brand_id: data.brand_id,
                email: data.email,
                role: data.role,
                brand_name: data.brands?.name,
            });
            setLoading(false);
        }
        validateToken();
    }, [token, supabase]);

    const handleCreateAccount = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!invite) return;
        setCreating(true);
        setError("");

        // Create account
        const { data: authData, error: signUpError } = await supabase.auth.signUp({
            email: invite.email,
            password,
            options: {
                data: { full_name: name },
            },
        });

        if (signUpError || !authData.user) {
            setError(signUpError?.message || "Failed to create account.");
            setCreating(false);
            return;
        }

        // Insert brand_members
        const { error: memberError } = await supabase.from("brand_members").insert({
            brand_id: invite.brand_id,
            user_id: authData.user.id,
            role: invite.role,
        });

        if (memberError) {
            setError("Account created but workspace access failed. Contact studio.");
            setCreating(false);
            return;
        }

        // Mark invite as accepted
        await supabase
            .from("invites")
            .update({ accepted: true })
            .eq("token", token);

        router.push(`/brands/${invite.brand_id}`);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8]">
                <div className="text-center">
                    <p
                        className="text-[28px] font-semibold text-[#111111] mb-2"
                        style={{ fontFamily: "var(--font-cormorant), serif" }}
                    >
                        MYRAN
                    </p>
                    <p className="text-[13px] text-[#999999]">Validating invitation…</p>
                </div>
            </div>
        );
    }

    if (error && !invite) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8] px-4">
                <div className="text-center max-w-[400px]">
                    <p
                        className="text-[28px] font-semibold text-[#111111] mb-4"
                        style={{ fontFamily: "var(--font-cormorant), serif" }}
                    >
                        MYRAN
                    </p>
                    <div className="rounded-lg bg-[#FFEBEE] border border-[#C62828]/20 px-4 py-3 text-[13px] text-[#C62828] mb-4">
                        {error}
                    </div>
                    <p className="text-[13px] text-[#999999]">
                        Contact{" "}
                        <a
                            href="mailto:myran.aiiiiii@gmail.com"
                            className="text-[#C9A96E] hover:underline"
                        >
                            myran.aiiiiii@gmail.com
                        </a>{" "}
                        for assistance.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8] px-4">
            <div className="w-full max-w-[400px] animate-fade-in">
                <div className="text-center mb-8">
                    <p
                        className="text-[32px] font-semibold text-[#111111] mb-2"
                        style={{ fontFamily: "var(--font-cormorant), serif" }}
                    >
                        MYRAN
                    </p>
                    <p
                        className="text-[11px] text-[#999999] uppercase tracking-[0.08em] mb-6"
                        style={{ fontFamily: "var(--font-dm-mono), ui-monospace, monospace" }}
                    >
                        Workspace Invitation
                    </p>
                    {invite?.brand_name && (
                        <p className="text-[16px] text-[#111111]">
                            You&apos;ve been invited to <strong>{invite.brand_name}</strong>&apos;s workspace.
                        </p>
                    )}
                </div>

                <form onSubmit={handleCreateAccount} className="space-y-4">
                    <Input
                        label="Email"
                        type="email"
                        value={invite?.email || ""}
                        disabled
                    />
                    <Input
                        label="Your Name"
                        placeholder="Full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                    <Input
                        label="Create Password"
                        type="password"
                        placeholder="Min 6 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        minLength={6}
                        required
                    />

                    {error && (
                        <div className="rounded-lg bg-[#FFEBEE] border border-[#C62828]/20 px-4 py-3 text-[13px] text-[#C62828]">
                            {error}
                        </div>
                    )}

                    <Button type="submit" disabled={creating} className="w-full">
                        {creating ? "Creating account…" : "Create Account & Enter Workspace"}
                    </Button>
                </form>
            </div>
        </div>
    );
}
