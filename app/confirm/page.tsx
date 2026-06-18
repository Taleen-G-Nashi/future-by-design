import type { ReactNode } from "react";
import Link from "next/link";
import { supabaseAdmin } from "../../lib/db/supabaseAdmin";

export const dynamic = "force-dynamic";

function ConfirmationShell({
  title,
  message,
  children,
}: {
  title: string;
  message: string;
  children?: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[#F8F5EF] px-6 py-32 text-center text-[#0B376D]">
      <div className="mx-auto max-w-2xl rounded-[32px] border border-[#D8C7B5] bg-[#FBF8F2] px-8 py-14 shadow-[0_20px_60px_rgba(11,55,109,0.1)]">
        <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#B8860B]">
          Future By Design
        </p>

        <h1 className="font-serif text-5xl">{title}</h1>

        <p className="mt-6 text-[#2F4057]">{message}</p>

        {children}

        <Link
          href="/"
          className="mt-10 inline-block rounded-full border border-[#B8860B] bg-[#B8860B] px-8 py-4 text-sm font-semibold uppercase tracking-wide text-[#FFF9F0] transition hover:bg-[#9A6B08]"
        >
          Back to Website
        </Link>
      </div>
    </main>
  );
}

function RegistrationDetails({
  registration,
}: {
  registration: {
    full_name: string;
    email: string;
    role: string;
    status: string;
  };
}) {
  return (
    <div className="mt-8 rounded-2xl border border-[#D8C7B5] bg-[#FBF8F2] p-6 text-left text-[#2F4057]">
      <p>
        <strong>Name:</strong> {registration.full_name}
      </p>
      <p>
        <strong>Email:</strong> {registration.email}
      </p>
      <p>
        <strong>Role:</strong> {registration.role}
      </p>
      <p>
        <strong>Status:</strong>{" "}
        {registration.status === "confirmed" ? "Confirmed" : "Pending"}
      </p>
    </div>
  );
}

export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{
    token?: string;
    email?: string;
    confirmed?: string;
    already?: string;
    expired?: string;
    error?: string;
  }>;
}) {
  const { token, email, confirmed, already, expired, error } =
    await searchParams;

  const normalizedEmail =
    typeof email === "string"
      ? decodeURIComponent(email).trim().toLowerCase()
      : "";

  if (error === "invalid") {
    return (
      <ConfirmationShell
        title="Invalid Confirmation Link"
        message="This confirmation link is missing required information."
      />
    );
  }

  if (expired === "1") {
    return (
      <ConfirmationShell
        title="Link Expired"
        message="This confirmation link has expired. Please return to the registration form and resend your confirmation email."
      />
    );
  }

  if ((confirmed === "1" || already === "1") && normalizedEmail) {
  const { data: existingRegistration, error: existingError } =
    await supabaseAdmin
      .from("registrations")
      .select("*")
      .eq("email", normalizedEmail)
      .maybeSingle();

  if (existingError) {
    console.error("Confirmed email lookup error:", existingError);
  }

  if (existingRegistration?.status === "confirmed") {
    return (
      <ConfirmationShell
        title={confirmed === "1" ? "Registration Confirmed" : "Already Confirmed"}
        message={
          confirmed === "1"
            ? `Thank you, ${existingRegistration.full_name}. Your registration has been confirmed successfully. Official tickets will be sent later by email. If you do not see your ticket when it is sent, please check your junk or spam folder.`
            : "Your registration is already confirmed. No further action is needed."
        }
      >
        <RegistrationDetails registration={existingRegistration} />
      </ConfirmationShell>
    );
  }
}

  if (!token) {
    if (normalizedEmail) {
      const { data: existingRegistration, error: existingError } =
        await supabaseAdmin
          .from("registrations")
          .select("*")
          .eq("email", normalizedEmail)
          .maybeSingle();

      if (existingError) {
        console.error("Missing-token email lookup error:", existingError);
      }

      if (existingRegistration?.status === "confirmed") {
        return (
          <ConfirmationShell
            title="Already Confirmed"
            message="Your registration is already confirmed. No further action is needed."
          >
            <RegistrationDetails registration={existingRegistration} />
          </ConfirmationShell>
        );
      }
    }

    return (
      <ConfirmationShell
        title="Invalid Confirmation Link"
        message="No confirmation token was found."
      />
    );
  }

  const { data: registration, error: fetchError } = await supabaseAdmin
    .from("registrations")
    .select("*")
    .eq("confirmation_token", token)
    .eq("email", normalizedEmail)
    .maybeSingle();

  if (fetchError) {
    console.error("Confirmation fetch error:", fetchError);

    return (
      <ConfirmationShell
        title="Something Went Wrong"
        message="We could not verify this confirmation link. Please contact support."
      />
    );
  }

  if (!registration) {
    if (normalizedEmail) {
      const { data: existingRegistration, error: existingError } =
        await supabaseAdmin
          .from("registrations")
          .select("*")
          .eq("email", normalizedEmail)
          .maybeSingle();

      if (existingError) {
        console.error("Existing registration fetch error:", existingError);
      }

      if (existingRegistration?.status === "confirmed") {
        return (
          <ConfirmationShell
            title="Already Confirmed"
            message="Your registration is already confirmed. No further action is needed."
          >
            <RegistrationDetails registration={existingRegistration} />
          </ConfirmationShell>
        );
      }
    }

    return (
      <ConfirmationShell
        title="Link Not Found"
        message="This confirmation link is invalid, expired, or belongs to a previous registration email. If you already confirmed, no further action is needed."
      />
    );
  }

  const isExpired =
    registration.confirmation_expires_at &&
    new Date(registration.confirmation_expires_at) < new Date();

  if (isExpired && registration.status !== "confirmed") {
    return (
      <ConfirmationShell
        title="Link Expired"
        message="This confirmation link has expired. Please return to the registration form and resend your confirmation email."
      />
    );
  }

  if (registration.status === "confirmed" || already === "1") {
    return (
      <ConfirmationShell
        title={confirmed === "1" ? "Registration Confirmed" : "Already Confirmed"}
        message={
          confirmed === "1"
            ? `Thank you, ${registration.full_name}. Your registration has been confirmed successfully. Official tickets will be sent later by email. If you do not see your ticket when it is sent, please check your junk or spam folder.`
            : "Your registration is already confirmed. No further action is needed."
        }
      >
        <RegistrationDetails registration={registration} />
      </ConfirmationShell>
    );
  }

  return (
    <ConfirmationShell
      title="Confirm Your Registration"
      message={`Hello ${registration.full_name}. Please click the button below to confirm your registration. If you do not see the confirmation email again later, please check your junk or spam folder.`}
    >
      <form action="/api/confirm-registration" method="POST" className="mt-8">
        <input type="hidden" name="token" value={token} />
        <input type="hidden" name="email" value={registration.email} />

        <button
          type="submit"
          className="rounded-full border border-[#B8860B] bg-[#B8860B] px-8 py-4 text-sm font-semibold uppercase tracking-wide text-[#FFF9F0] transition hover:bg-[#9A6B08]"
        >
          Confirm Registration
        </button>
      </form>

      <RegistrationDetails registration={registration} />
    </ConfirmationShell>
  );
}
