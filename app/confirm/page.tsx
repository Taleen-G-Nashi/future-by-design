import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  if (!token) {
    return (
      <main className="min-h-screen bg-[#EAE0D5] px-6 py-32 text-center text-[#3D2B1F]">
        <h1 className="font-serif text-5xl">Invalid confirmation link</h1>
        <p className="mt-6 text-[#5C4A3D]">No confirmation token was found.</p>
      </main>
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
      <main className="min-h-screen bg-[#EAE0D5] px-6 py-32 text-center text-[#3D2B1F]">
        <h1 className="font-serif text-5xl">Link not found</h1>
        <p className="mt-6 text-[#5C4A3D]">
          This confirmation link is invalid or has already been used.
        </p>
      </main>
    );
  }

  if (registration.status !== "confirmed") {
  await supabase
    .from("registrations")
    .update({
      status: "confirmed",
      confirmed_at: new Date().toISOString(),
    })
    .eq("id", registration.id);

  await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/send-ticket`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: registration.email,
      fullName: registration.full_name,
      role: registration.role,
    }),
  });

  await supabase
    .from("registrations")
    .update({
      ticket_sent: true,
    })
    .eq("id", registration.id);
}

  return (
    <main className="min-h-screen bg-[#EAE0D5] px-6 py-32 text-center text-[#3D2B1F]">
      <div className="mx-auto max-w-2xl rounded-[32px] border border-[#D8C7B5] bg-[#F7F1EA] px-8 py-14 shadow-[0_20px_60px_rgba(61,43,31,0.08)]">
        <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#9B7653]">
          Future By Design
        </p>

        <h1 className="font-serif text-5xl">Registration Confirmed</h1>

        <p className="mt-6 text-[#5C4A3D]">
          Thank you, {registration.full_name}. Your registration has been
          confirmed successfully.
        </p>

        <div className="mt-8 rounded-2xl border border-[#D8C7B5] bg-[#FBF8F3] p-6 text-left">
          <p><strong>Name:</strong> {registration.full_name}</p>
          <p><strong>Email:</strong> {registration.email}</p>
          <p><strong>Role:</strong> {registration.role}</p>
          <p><strong>Status:</strong> Confirmed</p>
        </div>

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