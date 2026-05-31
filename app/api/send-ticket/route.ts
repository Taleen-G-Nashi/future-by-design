import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  const { email, fullName, role } = await request.json();

  const { error } = await resend.emails.send({
    from: "Future By Design <onboarding@futurebydesignforum.com>",
    to: email,
    subject: "Your Future By Design ticket is confirmed",
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h2>Your registration is confirmed</h2>
        <p>Hello ${fullName},</p>
        <p>Your ticket for <strong>Future By Design</strong> has been confirmed.</p>

        <div style="border:1px solid #D8C7B5; padding:16px; border-radius:16px; margin-top:20px;">
          <p><strong>Name:</strong> ${fullName}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Role:</strong> ${role}</p>
          <p><strong>Status:</strong> Confirmed</p>
          <p><strong>Location:</strong> Omar Houri Hall, BAU Debbieh</p>
        </div>

        <p style="margin-top:20px;">Please keep this email with you on the day of the event.</p>
      </div>
    `,
  });

  if (error) {
    console.error("Ticket email error:", error);
    return NextResponse.json({ error }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}