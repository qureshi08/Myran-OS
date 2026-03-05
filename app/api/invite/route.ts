import { createClient } from "@/lib/supabase/server";
import { sendInviteEmail } from "@/lib/email";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const supabase = await createClient();
        const { email, brand_id, role } = await request.json();

        // Verify user is studio admin
        const {
            data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Create invite
        const { data: invite, error } = await supabase
            .from("invites")
            .insert({
                brand_id,
                email,
                role: role || "client_owner",
            })
            .select("*, brands(name)")
            .single();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }

        // Send email
        try {
            await sendInviteEmail(
                email,
                invite.brands?.name || "Your brand",
                invite.token
            );
        } catch (emailError) {
            // Don't fail the whole request if email fails
            console.error("Email send failed:", emailError);
        }

        return NextResponse.json({ success: true, invite });
    } catch (err) {
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
