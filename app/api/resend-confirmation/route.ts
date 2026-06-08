import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { enqueueConfirmationEmailJob } from "../../../lib/emailJobs";
import { rateLimit } from "../../../lib/rateLimit";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";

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
    }

    const emailJobQueued = await enqueueConfirmationEmailJob({
      registrationId: registration.id,
      email: normalizedEmail,
      fullName: registration.full_name,
      confirmationToken,
    });

    if (!emailJobQueued) {
      console.error("Resend confirmation email job failed to enqueue:", {
        registrationId: registration.id,
        email: normalizedEmail,
      });

      return NextResponse.json(
        { error: "Could not queue the confirmation email. Please try again." },
        { status: 500 }
      );
    }

    console.log("Resend confirmation email job enqueued:", {
      registrationId: registration.id,
      email: normalizedEmail,
    });

    return NextResponse.json({
      status: "resent",
      message: needsNewToken
        ? "Your previous confirmation link expired. We queued a new confirmation email."
        : "We queued another confirmation email.",
    });
  } catch (error) {
    console.error("Resend confirmation route error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
