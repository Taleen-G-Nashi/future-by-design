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
      key: "register",
      limit: 12,
      windowMs: 60 * 1000,
    });

    if (limited) return limited;

    const { fullName, email, phone, department, year, role } =
      await request.json();

    const normalizedFullName =
      typeof fullName === "string" ? fullName.trim() : "";
    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";
    const normalizedPhone = typeof phone === "string" ? phone.trim() : "";
    const normalizedDepartment =
      typeof department === "string" ? department.trim() : "";
    const normalizedYear = typeof year === "string" ? year.trim() : "";
    const roleOptions = [
      "Student",
      "Alumni",
      "BAU Faculty & Staff",
      "Guest",
      "Other",
    ];
    const normalizedRole =
      typeof role === "string" && roleOptions.includes(role.trim())
        ? role.trim()
        : "Student";
    const phoneDigits = normalizedPhone.replace(/\D/g, "");

    if (!normalizedFullName) {
      return NextResponse.json(
        { error: "Full name is required." },
        { status: 400 }
      );
    }

    if (!normalizedEmail) {
      return NextResponse.json(
        { error: "Email address is required." },
        { status: 400 }
      );
    }

    if (!normalizedPhone) {
      return NextResponse.json(
        { error: "Phone number is required." },
        { status: 400 }
      );
    }

    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      return NextResponse.json(
        { error: "Please enter a valid phone number." },
        { status: 400 }
      );
    }

    if (!normalizedDepartment) {
      return NextResponse.json(
        { error: "Please select your department." },
        { status: 400 }
      );
    }

    if (!normalizedYear) {
      return NextResponse.json(
        { error: "Please select your year or category." },
        { status: 400 }
      );
    }

    const confirmationToken = randomUUID();
    const confirmationExpiresAt = new Date(
      Date.now() + 24 * 60 * 60 * 1000
    ).toISOString();

    console.log("Confirmation token created:", {
      email: normalizedEmail,
      expiresAt: confirmationExpiresAt,
    });

    const { data: registration, error: insertError } = await supabaseAdmin
      .from("registrations")
      .insert([
        {
          full_name: normalizedFullName,
          email: normalizedEmail,
          phone: normalizedPhone,
          department: normalizedDepartment,
          year: normalizedYear,
          role: normalizedRole,
          status: "pending",
          confirmation_token: confirmationToken,
          confirmation_expires_at: confirmationExpiresAt,
          ticket_sent: false,
        },
      ])
      .select("id")
      .single();

    if (insertError) {
      if (insertError.code === "23505") {
        console.log("Duplicate registration email detected:", {
          email: normalizedEmail,
        });

        const { data: registration, error: fetchError } = await supabaseAdmin
          .from("registrations")
          .select("email, status, confirmation_expires_at")
          .eq("email", normalizedEmail)
          .maybeSingle();

        if (fetchError || !registration) {
          return NextResponse.json(
            {
              error:
                "This email is already registered. Please try resending your confirmation email.",
              canResend: true,
            },
            { status: 409 }
          );
        }

        if (registration.status === "confirmed") {
          return NextResponse.json(
            {
              status: "confirmed",
              message:
                "You are already registered and confirmed for this event.",
              canResend: false,
            },
            { status: 409 }
          );
        }

        const isExpired =
          registration.confirmation_expires_at &&
          new Date(registration.confirmation_expires_at) < new Date();

        return NextResponse.json(
          {
            status: isExpired ? "expired" : "pending",
            message: isExpired
              ? "Your previous confirmation link has expired. Please resend the confirmation email below."
              : "You already registered. Please check your email to confirm your registration. If you do not see it, please check your junk or spam folder. If you still cannot find the email, you can resend it below.",
            canResend: true,
          },
          { status: 409 }
        );
      }

      console.error("Registration insert error:", insertError);

      return NextResponse.json(
        { error: "Could not save your registration." },
        { status: 500 }
      );
    }

    console.log("Registration created:", {
      registrationId: registration.id,
      email: normalizedEmail,
    });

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
      fullName: normalizedFullName,
      confirmUrl,
    });

    if (emailError) {
      const status = getEmailErrorStatus(emailError);
      const message = getEmailErrorMessage(emailError);

      if (status === 429) {
        console.error("Resend 429 rate limit after registration:", {
          registrationId: registration.id,
          email: normalizedEmail,
        });
      } else {
        console.error("Resend error after registration:", {
          registrationId: registration.id,
          email: normalizedEmail,
          status,
          message,
        });
      }

      return NextResponse.json(
        {
          status: "email_send_failed",
          message:
            "Your registration was saved, but the confirmation email could not be sent. Please try resending the confirmation email below.",
          canResend: true,
        },
        { status: 202 }
      );
    }

    console.log("Resend success after registration:", {
      registrationId: registration.id,
      email: normalizedEmail,
      emailId: emailData?.id,
    });

    return NextResponse.json({
      status: "registered",
      message:
        "Your registration was saved. Please check your email to confirm your registration. If you do not see it, please check your junk or spam folder. Emails may take a few minutes to arrive.",
    });
  } catch (error) {
    console.error("Registration route error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
