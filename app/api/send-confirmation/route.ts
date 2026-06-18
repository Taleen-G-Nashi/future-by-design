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
      key: "send-confirmation",
      limit: 8,
      windowMs: 10 * 60 * 1000,
    });

    if (limited) return limited;

    const { email, token } = await request.json();

    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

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

    const { data: registration, error: fetchError } = await supabaseAdmin
      .from("registrations")
      .select("id, email, full_name, confirmation_token, status")
      .eq("email", normalizedEmail)
      .eq("confirmation_token", confirmationToken)
      .maybeSingle();

    if (fetchError) {
      console.error("Send confirmation lookup error:", fetchError);

      return NextResponse.json(
        { error: "Could not verify this confirmation request." },
        { status: 500 }
      );
    }

    if (!registration || registration.status === "confirmed") {
      return NextResponse.json(
        { error: "Confirmation request is invalid." },
        { status: 404 }
      );
    }

    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
    const confirmUrl = buildConfirmUrl({
      siteUrl,
      token: confirmationToken,
      email: normalizedEmail,
    });

    console.log("Confirmation email send attempted:", {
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
        console.error("Resend 429 rate limit on send-confirmation:", {
          registrationId: registration.id,
          email: normalizedEmail,
        });
      } else {
        console.error("Resend error on send-confirmation:", {
          registrationId: registration.id,
          email: normalizedEmail,
          status,
          message,
        });
      }

      return NextResponse.json(
        { error: message || "Confirmation email could not be sent." },
        { status: 500 }
      );
    }

    console.log("Resend success on send-confirmation:", {
      registrationId: registration.id,
      email: normalizedEmail,
      emailId: emailData?.id,
    });

    return NextResponse.json({
      status: "sent",
      message:
        "Confirmation email sent successfully. If you do not see it, please check your junk or spam folder.",
    });
  } catch (error) {
    console.error("Send confirmation route error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
