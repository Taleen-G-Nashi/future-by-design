import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import {
  buildConfirmUrl,
  getEmailErrorMessage,
  getEmailErrorStatus,
  sendConfirmationEmail,
} from "../../../lib/email/email";
import { supabaseAdmin } from "../../../lib/db/supabaseAdmin";
import { rateLimit } from "../../../lib/security/rateLimit";

export async function POST(request: Request) {
  try {
    const limited = rateLimit(request, {
      key: "resend-confirmation",
      limit: 5,
      windowMs: 10 * 60 * 1000,
    });

    if (limited) return limited;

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

      console.log("Confirmation token created:", {
        registrationId: registration.id,
        email: normalizedEmail,
        expiresAt: newConfirmationExpiresAt,
      });
    }

    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
    const confirmUrl = buildConfirmUrl({
      siteUrl,
      token: confirmationToken,
      email: normalizedEmail,
    });

    console.log("Confirmation email resend attempted:", {
      registrationId: registration.id,
      email: normalizedEmail,
    });

    const { data: emailData, error: emailError } = await sendConfirmationEmail({
      email: normalizedEmail,
      fullName: registration.full_name,
      confirmUrl,
    });

    if (emailError) {
      const status = getEmailErrorStatus(emailError);
      const message = getEmailErrorMessage(emailError);

      if (status === 429) {
        console.error("Resend 429 rate limit on confirmation resend:", {
          registrationId: registration.id,
          email: normalizedEmail,
        });
      } else {
        console.error("Resend error on confirmation resend:", {
          registrationId: registration.id,
          email: normalizedEmail,
          status,
          message,
        });
      }

      return NextResponse.json(
        { error: message || "Could not send the confirmation email." },
        { status: 500 }
      );
    }

    console.log("Resend success on confirmation resend:", {
      registrationId: registration.id,
      email: normalizedEmail,
      emailId: emailData?.id,
    });

    return NextResponse.json({
      status: "resent",
      message: needsNewToken
        ? "Your previous confirmation link expired. We sent a new confirmation email. If you do not see it, please check your junk or spam folder."
        : "We sent another confirmation email. If you do not see it, please check your junk or spam folder.",
    });
  } catch (error) {
    console.error("Resend confirmation route error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
