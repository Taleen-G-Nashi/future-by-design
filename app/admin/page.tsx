import { cookies } from "next/headers";
import { supabaseAdmin } from "../../lib/supabaseAdmin";
import AdminAddAttendee from "../../components/AdminAddAttendee";
import AdminRegistrationsTable from "../../components/AdminRegistrationsTable";
import AdminLogin from "../../components/AdminLogin";
import AdminLogoutButton from "../../components/AdminLogoutButton";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const cookieStore = await cookies();
  const isAuthorized = cookieStore.get("admin-auth")?.value === "true";

  if (!isAuthorized) {
    return <AdminLogin />;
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
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="mb-2 text-xs uppercase tracking-[0.35em] text-[#9B7653]">
              Future By Design
            </p>

            <h1 className="font-serif text-5xl">Admin Dashboard</h1>
          </div>

          <div className="shrink-0">
           <AdminLogoutButton />
          </div>
        </div>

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

        <AdminAddAttendee />

        <AdminRegistrationsTable registrations={registrations || []} />
      </div>
    </main>
  );
}