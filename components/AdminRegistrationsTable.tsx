"use client";

import { useMemo, useState } from "react";
import ExcelJS from "exceljs";

type Registration = {
  id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  department: string;
  year: string;
  role: string;
  status: string;
  created_at?: string;
  confirmed_at?: string | null;
  ticket_sent?: boolean;
  attendance?: boolean;
};

export default function AdminRegistrationsTable({
  registrations,
}: {
  registrations: Registration[];
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date-newest");
  const [sendingTicketId, setSendingTicketId] = useState<string | null>(null);
  const [isSendingUnsentTickets, setIsSendingUnsentTickets] = useState(false);
  const [updatingAttendanceId, setUpdatingAttendanceId] = useState<
    string | null
  >(null);

  const filteredRegistrations = useMemo(() => {
    return registrations
      .filter((person) => {
        const query = search.toLowerCase();

        const matchesSearch =
          person.full_name?.toLowerCase().includes(query) ||
          person.email?.toLowerCase().includes(query) ||
          person.phone?.toLowerCase().includes(query) ||
          person.department?.toLowerCase().includes(query);

        const matchesStatus =
          statusFilter === "all" || person.status === statusFilter;

        const matchesRole = roleFilter === "all" || person.role === roleFilter;

        return matchesSearch && matchesStatus && matchesRole;
      })
      .sort((a, b) => {
        if (sortBy === "date-newest") {
          return (
            new Date(b.created_at || 0).getTime() -
            new Date(a.created_at || 0).getTime()
          );
        }

        if (sortBy === "date-oldest") {
          return (
            new Date(a.created_at || 0).getTime() -
            new Date(b.created_at || 0).getTime()
          );
        }

        const lastNameA = a.full_name.trim().split(" ").at(-1) || "";
        const lastNameB = b.full_name.trim().split(" ").at(-1) || "";

        return lastNameA.localeCompare(lastNameB);
      });
  }, [registrations, search, statusFilter, roleFilter, sortBy]);

  async function exportExcel() {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Registrations");

    sheet.columns = [
      { header: "Attendance", key: "attendance", width: 18 },
      { header: "Name", key: "full_name", width: 25 },
      { header: "Email", key: "email", width: 35 },
      { header: "Phone", key: "phone", width: 20 },
      { header: "Faculty", key: "department", width: 25 },
      { header: "Year / Category", key: "year", width: 24 },
      { header: "Role", key: "role", width: 16 },
      { header: "Status", key: "status", width: 16 },
      { header: "Ticket Sent", key: "ticket_sent", width: 16 },
      { header: "Created At", key: "created_at", width: 25 },
      { header: "Confirmed At", key: "confirmed_at", width: 25 },
    ];

    filteredRegistrations.forEach((person) => {
      sheet.addRow({
        attendance: person.attendance ? "Attended" : "Not attended",
        full_name: person.full_name,
        email: person.email,
        phone: person.phone || "",
        department: person.department,
        year: person.year,
        role: person.role,
        status: person.status,
        ticket_sent: person.ticket_sent ? "Yes" : "No",
        created_at: person.created_at || "",
        confirmed_at: person.confirmed_at || "",
      });
    });

    const headerRow = sheet.getRow(1);

    headerRow.height = 28;

    headerRow.eachCell((cell) => {
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "0B376D" },
      };

      cell.font = {
        color: { argb: "FFF9F0" },
        bold: true,
      };

      cell.alignment = {
        horizontal: "center",
        vertical: "middle",
      };

      cell.border = {
        top: { style: "thin", color: { argb: "D8C7B5" } },
        left: { style: "thin", color: { argb: "D8C7B5" } },
        bottom: { style: "thin", color: { argb: "D8C7B5" } },
        right: { style: "thin", color: { argb: "D8C7B5" } },
      };
    });

    sheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return;

      row.height = 24;

      row.eachCell((cell) => {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: {
            argb: rowNumber % 2 === 0 ? "FBF8F2" : "F8F5EF",
          },
        };

        cell.font = {
          color: { argb: "0B376D" },
        };

        cell.alignment = {
          vertical: "middle",
          wrapText: true,
        };

        cell.border = {
          top: { style: "thin", color: { argb: "D8C7B5" } },
          left: { style: "thin", color: { argb: "D8C7B5" } },
          bottom: { style: "thin", color: { argb: "D8C7B5" } },
          right: { style: "thin", color: { argb: "D8C7B5" } },
        };
      });
    });

    sheet.views = [{ state: "frozen", ySplit: 1 }];

    const buffer = await workbook.xlsx.writeBuffer();

    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "future-by-design-registrations.xlsx";
    link.click();

    URL.revokeObjectURL(url);
  }

  async function exportAttendedExcel() {
    const attendedRegistrations = filteredRegistrations.filter(
      (person) => person.attendance
    );

    if (attendedRegistrations.length === 0) {
      alert("There are no attended people in the current list.");
      return;
    }

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Attended");

    sheet.columns = [
      { header: "Name", key: "full_name", width: 25 },
      { header: "Email", key: "email", width: 35 },
      { header: "Phone", key: "phone", width: 20 },
      { header: "Faculty", key: "department", width: 25 },
      { header: "Year / Category", key: "year", width: 24 },
      { header: "Role", key: "role", width: 16 },
      { header: "Status", key: "status", width: 16 },
      { header: "Ticket Sent", key: "ticket_sent", width: 16 },
      { header: "Created At", key: "created_at", width: 25 },
      { header: "Confirmed At", key: "confirmed_at", width: 25 },
    ];

    attendedRegistrations.forEach((person) => {
      sheet.addRow({
        full_name: person.full_name,
        email: person.email,
        phone: person.phone || "",
        department: person.department,
        year: person.year,
        role: person.role,
        status: person.status,
        ticket_sent: person.ticket_sent ? "Yes" : "No",
        created_at: person.created_at || "",
        confirmed_at: person.confirmed_at || "",
      });
    });

    const headerRow = sheet.getRow(1);

    headerRow.height = 28;

    headerRow.eachCell((cell) => {
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "0B376D" },
      };

      cell.font = {
        color: { argb: "FFF9F0" },
        bold: true,
      };

      cell.alignment = {
        horizontal: "center",
        vertical: "middle",
      };

      cell.border = {
        top: { style: "thin", color: { argb: "D8C7B5" } },
        left: { style: "thin", color: { argb: "D8C7B5" } },
        bottom: { style: "thin", color: { argb: "D8C7B5" } },
        right: { style: "thin", color: { argb: "D8C7B5" } },
      };
    });

    sheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return;

      row.height = 24;

      row.eachCell((cell) => {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: {
            argb: rowNumber % 2 === 0 ? "FBF8F2" : "F8F5EF",
          },
        };

        cell.font = {
          color: { argb: "0B376D" },
        };

        cell.alignment = {
          vertical: "middle",
          wrapText: true,
        };

        cell.border = {
          top: { style: "thin", color: { argb: "D8C7B5" } },
          left: { style: "thin", color: { argb: "D8C7B5" } },
          bottom: { style: "thin", color: { argb: "D8C7B5" } },
          right: { style: "thin", color: { argb: "D8C7B5" } },
        };
      });
    });

    sheet.views = [{ state: "frozen", ySplit: 1 }];

    const buffer = await workbook.xlsx.writeBuffer();

    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "future-by-design-attended.xlsx";
    link.click();

    URL.revokeObjectURL(url);
  }

  async function confirmManually(registrationId: string) {
    const response = await fetch("/api/admin-confirm", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        registrationId,
      }),
    });

    if (!response.ok) {
      const data = await response.json();
      alert(data.error || "Could not confirm attendee.");
      return;
    }

    window.location.reload();
  }

  async function sendTicket(registrationId: string) {
    setSendingTicketId(registrationId);

    const response = await fetch("/api/admin-resend-ticket", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        registrationId,
      }),
    });

    setSendingTicketId(null);

    if (!response.ok) {
      const data = await response.json();
      alert(data.error || "Could not send ticket.");
      return;
    }

    window.location.reload();
  }

  async function sendUnsentTickets() {
    const confirmedUnsentCount = registrations.filter(
      (person) => person.status === "confirmed" && !person.ticket_sent
    ).length;

    if (confirmedUnsentCount === 0) {
      alert("There are no confirmed attendees waiting for tickets.");
      return;
    }

    const confirmed = window.confirm(
      `Send ticket emails to ${confirmedUnsentCount} confirmed attendee${
        confirmedUnsentCount === 1 ? "" : "s"
      } who have not received tickets yet?`
    );

    if (!confirmed) return;

    setIsSendingUnsentTickets(true);

    const response = await fetch("/api/admin-send-unsent-tickets", {
      method: "POST",
      credentials: "include",
    });

    setIsSendingUnsentTickets(false);

    const data = await response.json();

    if (!response.ok) {
      alert(data.error || "Could not send unsent ticket emails.");
      return;
    }

    if (data.failedCount > 0) {
      alert(
        `${data.message}\n\nFailed emails:\n${data.failures
          .map((failure: { email: string; error: string }) =>
            `${failure.email}: ${failure.error}`
          )
          .join("\n")}`
      );
    } else {
      alert(data.message || "Ticket emails sent successfully.");
    }

    window.location.reload();
  }

  async function updateAttendance(registrationId: string, attendance: boolean) {
    setUpdatingAttendanceId(registrationId);

    const response = await fetch("/api/admin-attendance", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        registrationId,
        attendance,
      }),
    });

    setUpdatingAttendanceId(null);

    if (!response.ok) {
      const data = await response.json();
      alert(data.error || "Could not update attendance.");
      return;
    }

    window.location.reload();
  }

  return (
    <div className="mt-12 rounded-3xl border border-[#D8C7B5] bg-[#FBF8F2] p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#B8860B]">
            Registrations
          </p>

          <h2 className="mt-2 font-serif text-4xl text-[#0B376D]">
            Attendee List
          </h2>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={sendUnsentTickets}
            disabled={isSendingUnsentTickets}
            className="rounded-full border border-[#0B376D] px-6 py-3 text-sm font-semibold uppercase tracking-wide text-[#0B376D] transition hover:bg-[#0B376D] hover:text-[#FFF9F0] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSendingUnsentTickets ? "Sending..." : "Send unsent tickets"}
          </button>

          <button
            type="button"
            onClick={exportExcel}
            className="rounded-full border border-[#B8860B] bg-[#B8860B] px-6 py-3 text-sm font-semibold uppercase tracking-wide text-[#FFF9F0] transition hover:bg-[#9A6B08]"
          >
            Export Excel
          </button>

          <button
            type="button"
            onClick={exportAttendedExcel}
            className="rounded-full border border-[#0B376D] bg-[#0B376D] px-6 py-3 text-sm font-semibold uppercase tracking-wide text-[#FFF9F0] transition hover:bg-[#092B55]"
          >
            Export attended Excel
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-4">
        <input
          type="text"
          placeholder="Search name, email, phone, faculty..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-xl border border-[#D8C7B5] bg-[#FBF8F2] px-4 py-4 outline-none focus:border-[#B8860B]"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#D8C7B5] bg-[#FBF8F2] px-4 py-4 outline-none focus:border-[#B8860B]"
        >
          <option value="all">All statuses</option>
          <option value="confirmed">Confirmed</option>
          <option value="pending">Pending</option>
        </select>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-xl border border-[#D8C7B5] bg-[#FBF8F2] px-4 py-4 outline-none focus:border-[#B8860B]"
        >
          <option value="all">All roles</option>
          <option value="Student">Student</option>
          <option value="Alumni">Alumni</option>
          <option value="BAU Faculty & Staff">BAU Faculty & Staff</option>
          <option value="Guest">Guest</option>
          <option value="Other">Other</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-xl border border-[#D8C7B5] bg-[#FBF8F2] px-4 py-4 outline-none focus:border-[#B8860B]"
        >
          <option value="name">Sort by name</option>
          <option value="date-newest">Newest first</option>
          <option value="date-oldest">Oldest first</option>
        </select>
      </div>

      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[1650px] border-separate border-spacing-y-3 text-left text-sm">
          <thead>
            <tr className="text-xs uppercase tracking-wide text-[#B8860B]">
              <th className="px-4 py-3">Attendance</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Faculty</th>
              <th className="px-4 py-3">Year / Category</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Ticket</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredRegistrations.map((person) => (
              <tr key={person.id} className="bg-[#FBF8F2]">
                <td className="rounded-l-2xl px-4 py-5">
                  <button
                    type="button"
                    onClick={() =>
                      updateAttendance(person.id, !person.attendance)
                    }
                    disabled={updatingAttendanceId === person.id}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      person.attendance
                        ? "bg-green-100 text-green-700 hover:bg-green-200"
                        : "bg-red-100 text-red-700 hover:bg-red-200"
                    }`}
                  >
                    {updatingAttendanceId === person.id
                      ? "Updating..."
                      : person.attendance
                      ? "Attended"
                      : "Not attended"}
                  </button>
                </td>

                <td className="px-4 py-5 font-medium">
                  {person.full_name}
                </td>

                <td className="px-4 py-5">{person.email}</td>
                <td className="px-4 py-5">{person.phone || "—"}</td>
                <td className="px-4 py-5">{person.department}</td>
                <td className="px-4 py-5">{person.year}</td>
                <td className="px-4 py-5">{person.role}</td>

                <td className="px-4 py-5">
                  <span
                    className={`rounded-full px-4 py-2 text-xs font-semibold ${
                      person.status === "confirmed"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {person.status}
                  </span>
                </td>

                <td className="px-4 py-5">
                  <span
                    className={`rounded-full px-4 py-2 text-xs font-semibold ${
                      person.ticket_sent
                        ? "bg-green-100 text-green-700"
                        : person.status === "confirmed"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {person.ticket_sent
                      ? "Sent"
                      : person.status === "confirmed"
                      ? "Pending release"
                      : "Awaiting confirmation"}
                  </span>
                </td>

                <td className="rounded-r-2xl px-4 py-5">
                  <div className="flex gap-2">
                    {person.status !== "confirmed" && (
                      <button
                        type="button"
                        onClick={() => confirmManually(person.id)}
                        className="rounded-full bg-[#B8860B] px-4 py-2 text-xs font-semibold text-[#FFF9F0] transition hover:bg-[#9A6B08]"
                      >
                        Confirm
                      </button>
                    )}

                    {person.status === "confirmed" && (
                      <button
                        type="button"
                        onClick={() => sendTicket(person.id)}
                        disabled={sendingTicketId === person.id}
                        className="rounded-full border border-[#0B376D] px-4 py-2 text-xs font-semibold text-[#0B376D] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {sendingTicketId === person.id
                          ? "Sending..."
                          : person.ticket_sent
                          ? "Send again"
                          : "Send email"}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredRegistrations.length === 0 && (
          <p className="py-10 text-center text-[#2F4057]">
            No registrations found.
          </p>
        )}
      </div>
    </div>
  );
}
