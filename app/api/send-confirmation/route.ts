import { NextResponse } from "next/server";
import { enqueueConfirmationEmailJob } from "../../../lib/emailJobs";
import { rateLimit } from "../../../lib/rateLimit";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";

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

    const emailJobQueued = await enqueueConfirmationEmailJob({
      registrationId: registration.id,
      email: normalizedEmail,
      fullName: registration.full_name,
      confirmationToken,
    });

    if (!emailJobQueued) {
      console.error("Send confirmation email job failed to enqueue:", {
        registrationId: registration.id,
        email: normalizedEmail,
      });

      return NextResponse.json(
        { error: "Confirmation email could not be queued." },
        { status: 500 }
      );
    }

    console.log("Send confirmation email job enqueued:", {
      registrationId: registration.id,
      email: normalizedEmail,
    });

    return NextResponse.json({
      status: "queued",
      message: "Confirmation email queued successfully.",
    });
  } catch (error) {
    console.error("Send confirmation route error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
