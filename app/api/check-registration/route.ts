import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../../lib/db/supabaseAdmin";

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

    const { data: registration, error } = await supabaseAdmin
      .from("registrations")
      .select("email, status, confirmation_expires_at")
      .eq("email", normalizedEmail)
      .single();

    if (error || !registration) {
      return NextResponse.json(
        { error: "Registration not found." },
        { status: 404 }
      );
    }

    if (registration.status === "confirmed") {
      return NextResponse.json({
        status: "confirmed",
        message: "You are already registered and confirmed for this event.",
        canResend: false,
      });
    }

    const isExpired =
      registration.confirmation_expires_at &&
      new Date(registration.confirmation_expires_at) < new Date();

    if (isExpired) {
      return NextResponse.json({
        status: "expired",
        message:
          "Your previous confirmation link has expired. Please resend the confirmation email below.",
        canResend: true,
      });
    }

    return NextResponse.json({
      status: "pending",
      message:
        "You already registered. Please check your email to confirm your registration. If you do not see it, please check your junk or spam folder. If you still cannot find the email, you can resend it below.",
      canResend: true,
    });
  } catch (error) {
    console.error("Check registration error:", error);

    return NextResponse.json(
      { error: "Could not check registration status." },
      { status: 500 }
    );
  }
}
