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

  const registrationList = registrations || [];

  const total = registrationList.length;

  const confirmed = registrationList.filter(
    (item) => item.status === "confirmed"
  ).length;

  const pending = registrationList.filter(
    (item) => item.status === "pending"
  ).length;

  const byDepartment = registrationList.reduce<Record<string, number>>(
    (acc, item) => {
      const department = item.department?.trim() || "Unknown";
      acc[department] = (acc[department] || 0) + 1;
      return acc;
    },
    {}
  );

  const byYear = registrationList.reduce<Record<string, number>>(
    (acc, item) => {
      const year = item.year?.trim() || "Unknown";
      acc[year] = (acc[year] || 0) + 1;
      return acc;
    },
    {}
  );

  const departmentEntries = Object.entries(byDepartment).sort(
    (a, b) => b[1] - a[1]
  );

  const yearEntries = Object.entries(byYear).sort((a, b) => b[1] - a[1]);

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

        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <div className="rounded-3xl border border-[#D8C7B5] bg-[#F7F1EA] p-8">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm uppercase tracking-wide text-[#9B7653]">
                By Department
              </p>
              <span className="rounded-full bg-[#EAE0D5] px-3 py-1 text-xs font-semibold text-[#5C4A3D]">
                {departmentEntries.length} groups
              </span>
            </div>

            <div className="mt-6 space-y-3">
              {departmentEntries.length > 0 ? (
                departmentEntries.map(([department, count]) => (
                  <div
                    key={department}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-[#D8C7B5] bg-[#FBF8F3] px-4 py-3"
                  >
                    <span className="text-sm font-medium">{department}</span>
                    <span className="rounded-full bg-[#3D2B1F] px-3 py-1 text-sm font-semibold text-[#F5EFE8]">
                      {count}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#7A6758]">
                  No registrations yet.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-[#D8C7B5] bg-[#F7F1EA] p-8">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm uppercase tracking-wide text-[#9B7653]">
                By Year
              </p>
              <span className="rounded-full bg-[#EAE0D5] px-3 py-1 text-xs font-semibold text-[#5C4A3D]">
                {yearEntries.length} groups
              </span>
            </div>

            <div className="mt-6 space-y-3">
              {yearEntries.length > 0 ? (
                yearEntries.map(([year, count]) => (
                  <div
                    key={year}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-[#D8C7B5] bg-[#FBF8F3] px-4 py-3"
                  >
                    <span className="text-sm font-medium">{year}</span>
                    <span className="rounded-full bg-[#3D2B1F] px-3 py-1 text-sm font-semibold text-[#F5EFE8]">
                      {count}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#7A6758]">
                  No registrations yet.
                </p>
              )}
            </div>
          </div>
        </div>

        <AdminAddAttendee />

        <AdminRegistrationsTable registrations={registrationList} />
      </div>
    </main>
  );
}