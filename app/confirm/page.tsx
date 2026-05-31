import { supabaseAdmin } from "../../lib/supabaseAdmin";

export const dynamic = "force-dynamic";

function ConfirmationShell({
  title,
  message,
  children,
}: {
  title: string;
  message: string;
  children?: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[#EAE0D5] px-6 py-32 text-center text-[#3D2B1F]">
      <div className="mx-auto max-w-2xl rounded-[32px] border border-[#D8C7B5] bg-[#F7F1EA] px-8 py-14 shadow-[0_20px_60px_rgba(61,43,31,0.08)]">
        <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#9B7653]">
          Future By Design
        </p>

        <h1 className="font-serif text-5xl">{title}</h1>

        <p className="mt-6 text-[#5C4A3D]">{message}</p>

        {children}

        <a
          href="/"
          className="mt-10 inline-block rounded-full border border-[#3D2B1F] bg-[#3D2B1F] px-8 py-4 text-sm font-semibold uppercase tracking-wide text-[#F5EFE8]"
        >
          Back to Website
        </a>
      </div>
    </main>
  );
}

export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; email?: string }>;
}) {
  const { token, email } = await searchParams;

  const normalizedEmail =
    typeof email === "string" ? decodeURIComponent(email).trim().toLowerCase() : "";

  if (!token) {
    return (
      <ConfirmationShell
        title="Invalid confirmation link"
        message="No confirmation token was found."
      />
    );
  }

  const { data: registration, error: fetchError } = await supabaseAdmin
    .from("registrations")
    .select("*")
    .eq("confirmation_token", token)
    .maybeSingle();

  if (fetchError) {
    console.error("Confirmation fetch error:", fetchError);

    return (
      <ConfirmationShell
        title="Something went wrong"
        message="We could not verify this confirmation link. Please contact support."
      />
    );
  }

  if (!registration) {
    if (normalizedEmail) {
      const { data: existingRegistration } = await supabaseAdmin
        .from("registrations")
        .select("*")
        .eq("email", normalizedEmail)
        .maybeSingle();

      if (existingRegistration?.status === "confirmed") {
        return (
          <ConfirmationShell
            title="Already Confirmed"
            message="Your registration is already confirmed. No further action is needed."
          >
            <div className="mt-8 rounded-2xl border border-[#D8C7B5] bg-[#FBF8F3] p-6 text-left">
              <p>
                <strong>Name:</strong> {existingRegistration.full_name}
              </p>
              <p>
                <strong>Email:</strong> {existingRegistration.email}
              </p>
              <p>
                <strong>Role:</strong> {existingRegistration.role}
              </p>
              <p>
                <strong>Status:</strong> Confirmed
              </p>
            </div>
          </ConfirmationShell>
        );
      }
    }

    return (
      <ConfirmationShell
        title="Link not found"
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
        title="Link expired"
        message="This confirmation link has expired. Please return to the registration form and resend your confirmation email."
      />
    );
  }

  if (registration.status !== "confirmed") {
    const { error: updateError } = await supabaseAdmin
      .from("registrations")
      .update({
        status: "confirmed",
        confirmed_at: new Date().toISOString(),
      })
      .eq("id", registration.id);

    if (updateError) {
      console.error("Confirmation update error:", updateError);

      return (
        <ConfirmationShell
          title="Something went wrong"
          message="Your registration could not be confirmed. Please contact support."
        />
      );
    }
  }

  return (
    <ConfirmationShell
      title={
        registration.status === "confirmed"
          ? "Already Confirmed"
          : "Registration Confirmed"
      }
      message={`Thank you, ${registration.full_name}. Your registration has been confirmed successfully. Official tickets will be sent later by email.`}
    >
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
    </ConfirmationShell>
  );
}