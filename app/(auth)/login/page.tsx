"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        const supabase = createClient();
        const { error: authError } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (authError) {
            setError(authError.message);
            setLoading(false);
            return;
        }

        router.push("/studio");
        router.refresh();
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8] px-4">
            <div className="w-full max-w-[400px] animate-fade-in">
                {/* Logo */}
                <div className="flex flex-col items-center mb-10">
                    <Image
                        src="/myran-logo.jpeg"
                        alt="Myran Studio"
                        width={280}
                        height={180}
                        className="rounded-xl mb-6"
                        priority
                    />
                    <p
                        className="text-[11px] text-[#999999] uppercase tracking-[0.08em]"
                        style={{
                            fontFamily: "var(--font-dm-mono), ui-monospace, monospace",
                        }}
                    >
                        Studio Platform
                    </p>
                </div>

                {/* Form */}
                <form onSubmit={handleLogin} className="space-y-4">
                    <Input
                        label="Email"
                        type="email"
                        placeholder="you@brand.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <Input
                        label="Password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    {error && (
                        <div className="rounded-lg bg-[#FFEBEE] border border-[#C62828]/20 px-4 py-3 text-[13px] text-[#C62828]">
                            {error}
                        </div>
                    )}

                    <Button
                        type="submit"
                        disabled={loading}
                        className="w-full"
                    >
                        {loading ? "Signing in…" : "Sign In"}
                    </Button>
                </form>

                {/* Footer */}
                <div className="mt-6 text-center">
                    <button
                        className="text-[13px] text-[#999999] hover:text-[#555555] transition-colors cursor-pointer"
                        style={{
                            fontFamily: "var(--font-dm-sans), system-ui, sans-serif",
                        }}
                    >
                        Forgot password?
                    </button>
                </div>

                <p
                    className="text-center mt-12 text-[11px] text-[#CCCCCC]"
                    style={{
                        fontFamily: "var(--font-dm-mono), ui-monospace, monospace",
                    }}
                >
                    Invite-only access · No public registration
                </p>
            </div>
        </div>
    );
}
