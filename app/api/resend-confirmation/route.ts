import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!normalizedEmail) {
      return NextResponse.json(
        { error: "Email address is required." },
        { status: 400 }
      );
    }

    const { data: registration, error: fetchError } = await supabaseAdmin
      .from("registrations")
      .select("*")
      .eq("email", normalizedEmail)
      .maybeSingle();

    if (fetchError) {
      console.error("Fetch registration error:", fetchError);

      return NextResponse.json(
        { error: "Could not check your registration." },
        { status: 500 }
      );
    }

    if (!registration) {
      return NextResponse.json(
        { error: "No registration was found for this email address." },
        { status: 404 }
      );
    }

    if (registration.status === "confirmed") {
      return NextResponse.json({
        status: "confirmed",
        message: "Your registration is already confirmed.",
      });
    }

    let confirmationToken = registration.confirmation_token;

    const expiresAt = registration.confirmation_expires_at
      ? new Date(registration.confirmation_expires_at)
      : null;

    const needsNewToken =
      !confirmationToken || !expiresAt || expiresAt.getTime() < Date.now();

    if (needsNewToken) {
      confirmationToken = randomUUID();

      const newConfirmationExpiresAt = new Date(
        Date.now() + 24 * 60 * 60 * 1000
      ).toISOString();

      const { error: updateError } = await supabaseAdmin
        .from("registrations")
        .update({
          confirmation_token: confirmationToken,
          confirmation_expires_at: newConfirmationExpiresAt,
          status: "pending",
        })
        .eq("id", registration.id);

      if (updateError) {
        console.error("Confirmation token update error:", updateError);

        return NextResponse.json(
          { error: "Could not refresh the confirmation link." },
          { status: 500 }
        );
      }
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
          <p>Hello ${registration.full_name},</p>
          <p>Please confirm your registration for Future By Design.</p>

          <a href="${confirmUrl}" style="display:inline-block;padding:12px 20px;background:#3D2B1F;color:#fff;text-decoration:none;border-radius:24px;">
            Confirm Registration
          </a>

          <p style="margin-top:16px;color:#666;font-size:13px;">
            This confirmation link expires after 24 hours.
          </p>

          <p style="margin-top:16px;color:#666;font-size:13px;">
            Official tickets will be sent later by email.
          </p>
        </div>
      `,
    });

    if (emailError) {
      console.error("Resend confirmation email error:", emailError);

      return NextResponse.json(
        { error: "Confirmation email could not be sent." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      status: "resent",
      message: needsNewToken
        ? "Your previous confirmation link expired. We sent you a new confirmation email."
        : "We sent you another confirmation email.",
    });
  } catch (error) {
    console.error("Resend confirmation route error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}