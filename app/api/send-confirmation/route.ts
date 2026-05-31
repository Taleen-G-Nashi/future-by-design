import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  const { email, fullName, token } = await request.json();

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const confirmUrl = `${siteUrl}/confirm?token=${encodeURIComponent(
  token
)}&email=${encodeURIComponent(email)}`;

  const { error } = await resend.emails.send({
    from: "Future By Design <noreply@futurebydesignforum.com>",
    to: email,
    subject: "Confirm your Future By Design registration",
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h2>Confirm your registration</h2>
        <p>Hello ${fullName},</p>
        <p>Please confirm your registration for Future By Design.</p>
        <a href="${confirmUrl}" style="display:inline-block;padding:12px 20px;background:#3D2B1F;color:#fff;text-decoration:none;border-radius:24px;">
          Confirm Registration
        </a>
      </div>
    `,
  });

  /*if (error) {
    return NextResponse.json({ error }, { status: 500 });
  }*/

  //here

  if (error) {
  console.error("Resend error:", error);
  return NextResponse.json({ error }, { status: 500 });
}

  return NextResponse.json({ success: true });
}