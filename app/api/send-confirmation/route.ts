import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const { email, fullName, token } = await request.json();

    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    const normalizedFullName =
      typeof fullName === "string" ? fullName.trim() : "there";

    const confirmationToken = typeof token === "string" ? token : "";

    if (!normalizedEmail) {
      return NextResponse.json(
        { error: "Email address is required." },
        { status: 400 }
      );
    }

    if (!confirmationToken) {
      return NextResponse.json(
        { error: "Confirmation token is required." },
        { status: 400 }
      );
    }

    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;

    const confirmUrl = `${siteUrl}/confirm?token=${encodeURIComponent(
      confirmationToken
    )}&email=${encodeURIComponent(normalizedEmail)}`;

    const { error: emailError } = await resend.emails.send({
      from: "Future By Design <noreply@futurebydesignforum.com>",
      to: normalizedEmail,
      subject: "Confirm your Future By Design registration",
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6;">
          <h2>Confirm your registration</h2>

          <p>Hello ${normalizedFullName},</p>

          <p>
            Thank you for registering for Future By Design.
            Please confirm your registration by opening the link below.
          </p>

          <a href="${confirmUrl}" style="display:inline-block;padding:12px 20px;background:#3D2B1F;color:#fff;text-decoration:none;border-radius:24px;">
            Open Confirmation Page
          </a>

          <p style="margin-top:16px;color:#666;font-size:13px;">
            On the confirmation page, you will need to click the confirmation button to complete your registration.
          </p>

          <p style="margin-top:16px;color:#666;font-size:13px;">
            Official tickets will be sent later by email.
          </p>
        </div>
      `,
    });

    if (emailError) {
      console.error("Send confirmation email error:", emailError);

      return NextResponse.json(
        { error: "Confirmation email could not be sent." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      status: "sent",
      message: "Confirmation email sent successfully.",
    });
  } catch (error) {
    console.error("Send confirmation route error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}