import { createClient } from "@supabase/supabase-js";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  if (!token) {
    return (
      <ConfirmationMessage
        title="Invalid confirmation link"
        message="No confirmation token was found."
        variant="error"
      />
    );
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data: registration, error: fetchError } = await supabase
    .from("registrations")
    .select("*")
    .eq("confirmation_token", token)
    .single();

  if (fetchError || !registration) {
    return (
      <ConfirmationMessage
        title="Link not found"
        message="This confirmation link is invalid or has already been used."
        variant="error"
      />
    );
  }

  const isAlreadyConfirmed = registration.status === "confirmed";

  if (isAlreadyConfirmed) {
    return (
      <ConfirmationMessage
        title="Already confirmed"
        message={`Hi ${registration.full_name}, your registration is already confirmed. Your ticket has already been issued.`}
        variant="success"
        registration={registration}
      />
    );
  }

  const expiresAt = registration.confirmation_expires_at
    ? new Date(registration.confirmation_expires_at)
    : null;

  const isExpired = expiresAt ? expiresAt.getTime() < Date.now() : false;

  if (isExpired) {
    return (
      <ConfirmationMessage
        title="Confirmation link expired"
        message="This confirmation link has expired. Please register again or request a new confirmation email."
        variant="warning"
      />
    );
  }

  const { error: updateError } = await supabase
  .from("registrations")
  .update({
    status: "confirmed",
    confirmed_at: new Date().toISOString(),
    confirmation_token: null,
    confirmation_expires_at: null,
  })
  .eq("id", registration.id);

  if (updateError) {
    return (
      <ConfirmationMessage
        title="Confirmation failed"
        message="Something went wrong while confirming your registration. Please try again."
        variant="error"
      />
    );
  }

  const ticketResponse = await fetch(
    `${process.env.NEXT_PUBLIC_SITE_URL}/api/send-ticket`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: registration.email,
        fullName: registration.full_name,
        role: registration.role,
      }),
    }
  );

  if (ticketResponse.ok) {
    await supabase
      .from("registrations")
      .update({
        ticket_sent: true,
      })
      .eq("id", registration.id);
  }

  return (
    <ConfirmationMessage
      title="Registration confirmed"
      message={`Thank you, ${registration.full_name}. Your registration has been confirmed successfully.${
        ticketResponse.ok
          ? " Your ticket has been sent to your email."
          : " However, we could not send your ticket email automatically. Please contact the event team."
      }`}
      variant={ticketResponse.ok ? "success" : "warning"}
      registration={{
        ...registration,
        status: "confirmed",
      }}
    />
  );
}

function ConfirmationMessage({
  title,
  message,
  variant,
  registration,
}: {
  title: string;
  message: string;
  variant: "success" | "warning" | "error";
  registration?: {
    full_name: string;
    email: string;
    role: string;
    status: string;
  };
}) {
  const badgeStyles = {
    success: "bg-[#E7F3E8] text-[#2F6B3F] border-[#B7D8BC]",
    warning: "bg-[#FFF4D8] text-[#8A5A00] border-[#E6C56A]",
    error: "bg-[#F8E2E0] text-[#8A2F25] border-[#E0A09A]",
  };

  return (
    <main className="min-h-screen bg-[#EAE0D5] px-6 py-32 text-center text-[#3D2B1F]">
      <div className="mx-auto max-w-2xl rounded-[32px] border border-[#D8C7B5] bg-[#F7F1EA] px-8 py-14 shadow-[0_20px_60px_rgba(61,43,31,0.08)]">
        <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#9B7653]">
          Future By Design
        </p>

        <div
          className={`mx-auto mb-6 inline-flex rounded-full border px-4 py-2 text-sm font-semibold ${badgeStyles[variant]}`}
        >
          {variant === "success"
            ? "Confirmed"
            : variant === "warning"
            ? "Action needed"
            : "Unable to confirm"}
        </div>

        <h1 className="font-serif text-5xl">{title}</h1>

        <p className="mt-6 text-[#5C4A3D]">{message}</p>

        {registration && (
          <div className="mt-8 rounded-2xl border border-[#D8C7B5] bg-[#FBF8F3] p-6 text-left">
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
              <strong>Status:</strong> Confirmed
            </p>
          </div>
        )}

        <Link
          href="/"
          className="mt-10 inline-block rounded-full border border-[#3D2B1F] bg-[#3D2B1F] px-8 py-4 text-sm font-semibold uppercase tracking-wide text-[#F5EFE8]"
        >
          Back to Website
        </Link>
      </div>
    </main>
  );
}