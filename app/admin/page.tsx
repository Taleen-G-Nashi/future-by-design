import { supabaseAdmin } from "../../lib/supabaseAdmin";
import AdminAddAttendee from "../../components/AdminAddAttendee";
import AdminRegistrationsTable from "../../components/AdminRegistrationsTable";

export const dynamic = "force-dynamic";

type AdminPageProps = {
  searchParams: Promise<{
    password?: string;
  }>;
};

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const { password } = await searchParams;

  const isAuthorized = password === process.env.ADMIN_PASSWORD;

  if (!isAuthorized) {
    return (
      <main className="min-h-screen bg-[#EAE0D5] px-6 py-32 text-[#3D2B1F]">
        <div className="mx-auto max-w-md rounded-[28px] border border-[#D8C7B5] bg-[#F7F1EA] p-8 shadow-[0_20px_60px_rgba(61,43,31,0.08)]">
          <p className="mb-3 text-xs uppercase tracking-[0.35em] text-[#9B7653]">
            Admin Access
          </p>

          <h1 className="font-serif text-4xl">Enter Password</h1>

          <form className="mt-8 space-y-5">
            <input
              type="password"
              name="password"
              placeholder="Admin password"
              className="w-full rounded-xl border border-[#D8C7B5] bg-[#FBF8F3] px-4 py-4 outline-none focus:border-[#9B7653]"
            />

            <button
              type="submit"
              className="w-full rounded-full border border-[#3D2B1F] bg-[#3D2B1F] px-6 py-4 text-sm font-semibold uppercase tracking-wide text-[#F5EFE8] shadow-md"
            >
              Open Dashboard
            </button>
          </form>
        </div>
      </main>
    );
  }

  const { data: registrations } = await supabaseAdmin
    .from("registrations")
    .select("*")
    .order("created_at", { ascending: false });

  const total = registrations?.length || 0;
  const confirmed =
    registrations?.filter((item) => item.status === "confirmed").length || 0;
  const pending =
    registrations?.filter((item) => item.status === "pending").length || 0;

  return (
    <main className="min-h-screen bg-[#EAE0D5] px-6 py-24 text-[#3D2B1F]">
      <div className="mx-auto max-w-7xl">
        <p className="mb-2 text-xs uppercase tracking-[0.35em] text-[#9B7653]">
          Future By Design
        </p>

        <h1 className="font-serif text-5xl">Admin Dashboard</h1>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <div className="rounded-3xl border border-[#D8C7B5] bg-[#F7F1EA] p-8">
            <p className="text-sm uppercase tracking-wide text-[#9B7653]">
              Total Registrations
            </p>
            <h2 className="mt-4 text-5xl font-bold">{total}</h2>
          </div>

          <div className="rounded-3xl border border-[#D8C7B5] bg-[#F7F1EA] p-8">
            <p className="text-sm uppercase tracking-wide text-[#9B7653]">
              Confirmed
            </p>
            <h2 className="mt-4 text-5xl font-bold">{confirmed}</h2>
          </div>

          <div className="rounded-3xl border border-[#D8C7B5] bg-[#F7F1EA] p-8">
            <p className="text-sm uppercase tracking-wide text-[#9B7653]">
              Pending
            </p>
            <h2 className="mt-4 text-5xl font-bold">{pending}</h2>
          </div>
        </div>

        <AdminAddAttendee adminPassword={password || ""} />

        <AdminRegistrationsTable registrations={registrations || []} />
      </div>
    </main>
  );
}