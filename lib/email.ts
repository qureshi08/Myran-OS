import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendInviteEmail(
    email: string,
    brandName: string,
    token: string
) {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const inviteUrl = `${appUrl}/invite/${token}`;

    await resend.emails.send({
        from: "Myran Studio <hello@myran.ai>",
        to: email,
        subject: `You've been invited to ${brandName}'s workspace`,
        html: `
      <div style="font-family: 'DM Sans', system-ui, sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 24px;">
        <h1 style="font-family: 'Cormorant Garamond', serif; font-size: 32px; font-weight: 600; color: #0F0F0F; margin-bottom: 8px;">
          MYRAN
        </h1>
        <p style="font-size: 11px; color: #999999; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 32px;">
          Studio Platform
        </p>
        <p style="font-size: 16px; color: #111111; line-height: 1.6; margin-bottom: 24px;">
          You've been invited to <strong>${brandName}</strong>'s workspace on Myran.
        </p>
        <p style="font-size: 14px; color: #555555; line-height: 1.6; margin-bottom: 32px;">
          Click the button below to create your account and access your workspace.
        </p>
        <a href="${inviteUrl}" style="display: inline-block; background: #0F0F0F; color: #FAFAF8; padding: 12px 32px; border-radius: 8px; text-decoration: none; font-size: 14px; font-weight: 500;">
          Accept Invitation
        </a>
        <p style="font-size: 12px; color: #999999; margin-top: 32px; line-height: 1.5;">
          This invitation expires in 7 days. If you didn't expect this email, you can safely ignore it.
        </p>
      </div>
    `,
    });
}

export async function sendSubmissionEmail(
    email: string,
    brandName: string,
    campaignName: string,
    roundNumber: number
) {
    await resend.emails.send({
        from: "Myran Studio <hello@myran.ai>",
        to: email,
        subject: `New submission: ${campaignName} — Round ${roundNumber}`,
        html: `
      <div style="font-family: 'DM Sans', system-ui, sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 24px;">
        <h1 style="font-family: 'Cormorant Garamond', serif; font-size: 32px; font-weight: 600; color: #0F0F0F;">MYRAN</h1>
        <p style="font-size: 16px; color: #111111; line-height: 1.6; margin: 24px 0;">
          A new submission round is ready for your review.
        </p>
        <p style="font-size: 14px; color: #555555; margin-bottom: 8px;">
          <strong>Brand:</strong> ${brandName}
        </p>
        <p style="font-size: 14px; color: #555555; margin-bottom: 8px;">
          <strong>Campaign:</strong> ${campaignName}
        </p>
        <p style="font-size: 14px; color: #555555; margin-bottom: 24px;">
          <strong>Round:</strong> ${roundNumber}
        </p>
        <p style="font-size: 13px; color: #999999;">
          Log in to your workspace to review the assets.
        </p>
      </div>
    `,
    });
}
