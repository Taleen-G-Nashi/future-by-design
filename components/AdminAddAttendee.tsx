"use client";

import { useState, type FormEvent } from "react";

const departments = [
  "Architecture",
  "Business",
  "Engineering",
  "Law & Political Science",
  "Human Sciences",
  "Health Sciences",
  "Pharmacy",
  "Medicine",
  "Dentistry",
  "Science",
  "Other",
];

const categories = [
  "Student",
  "Alumni",
  "BAU Faculty & Staff",
  "Guest",
  "Other",
];

const studentYears = [
  "First year",
  "Second year",
  "Third year",
  "Fourth year",
  "Fifth year",
  "Graduate",
];

const currentYear = new Date().getFullYear();
const graduationYears = Array.from(
  { length: currentYear - 1960 + 1 },
  (_, index) => String(currentYear - index)
);

const academicTitleOptions = [
  "Professor",
  "Associate Professor",
  "Assistant Professor",
  "Lecturer",
  "Instructor",
  "Teaching Assistant",
  "PhD Candidate",
  "Administrative Staff",
  "Other",
];

const yearOptionsByRole: Record<string, string[]> = {
  Student: studentYears,
  Alumni: graduationYears,
  "BAU Faculty & Staff": academicTitleOptions,
};

const yearFieldByRole: Record<
  string,
  {
    label: string;
    placeholder: string;
  }
> = {
  Student: {
    label: "Year",
    placeholder: "Select year",
  },
  Alumni: {
    label: "Graduation year",
    placeholder: "Select graduation year",
  },
  "BAU Faculty & Staff": {
    label: "Academic title / position",
    placeholder: "Select academic title / position",
  },
};

const rolesWithAcademicFields = ["Student", "Alumni", "BAU Faculty & Staff"];

export default function AdminAddAttendee() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");
  const [role, setRole] = useState("Student");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const showAcademicFields = rolesWithAcademicFields.includes(role);
  const yearOptions = yearOptionsByRole[role] || [];
  const yearField = yearFieldByRole[role];

  function handleRoleChange(nextRole: string) {
    setRole(nextRole);
    setDepartment("");
    setYear("");
  }

  async function handleAdd(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    const submittedDepartment = showAcademicFields ? department : "N/A";
    const submittedYear = showAcademicFields ? year : role;

    const response = await fetch("/api/admin-add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fullName,
        email,
        phone,
        department: submittedDepartment,
        year: submittedYear,
        role,
      }),
    });

    setLoading(false);

    if (!response.ok) {
      const data = await response.json();
      setMessage(data.error || "Could not add attendee.");
      return;
    }

    setMessage("Attendee added successfully. Ticket will be sent later.");

    setFullName("");
    setEmail("");
    setPhone("");
    setDepartment("");
    setYear("");
    setRole("Student");

    window.location.reload();
  }

  return (
    <div className="mt-12 rounded-3xl border border-[#D8C7B5] bg-[#FBF8F2] p-6">
      <p className="mb-3 text-xs uppercase tracking-[0.35em] text-[#B8860B]">
        Manual Entry
      </p>

      <h2 className="font-serif text-4xl text-[#0B376D]">Add Attendee</h2>

      <form onSubmit={handleAdd} className="mt-8 grid gap-5 md:grid-cols-2">
        <input
          type="text"
          placeholder="Full name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
          className="rounded-xl border border-[#D8C7B5] bg-[#FBF8F2] px-4 py-4 outline-none focus:border-[#B8860B]"
        />

        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="rounded-xl border border-[#D8C7B5] bg-[#FBF8F2] px-4 py-4 outline-none focus:border-[#B8860B]"
        />

        <input
          type="tel"
          inputMode="tel"
          placeholder="Phone number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
          className="rounded-xl border border-[#D8C7B5] bg-[#FBF8F2] px-4 py-4 outline-none focus:border-[#B8860B]"
        />

        <select
          value={role}
          onChange={(e) => handleRoleChange(e.target.value)}
          className="rounded-xl border border-[#D8C7B5] bg-[#FBF8F2] px-4 py-4 outline-none focus:border-[#B8860B]"
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        {showAcademicFields && (
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            required
            className="rounded-xl border border-[#D8C7B5] bg-[#FBF8F2] px-4 py-4 outline-none focus:border-[#B8860B]"
          >
            <option value="" disabled hidden>Select faculty</option>
            {departments.map((departmentOption) => (
              <option key={departmentOption} value={departmentOption}>
                {departmentOption}
              </option>
            ))}
          </select>
        )}

        {showAcademicFields && (
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            required
            className="rounded-xl border border-[#D8C7B5] bg-[#FBF8F2] px-4 py-4 outline-none focus:border-[#B8860B]"
          >
            <option value="" disabled hidden>
              {yearField?.placeholder}
            </option>
            {yearOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-3 rounded-full border border-[#B8860B] bg-[#B8860B] px-6 py-4 text-sm font-semibold uppercase tracking-wide text-[#FFF9F0] shadow-md transition hover:bg-[#9A6B08] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#FFF9F0]/40 border-t-[#FFF9F0]" />
          )}
          <span>{loading ? "Adding..." : "Add Attendee"}</span>
        </button>
      </form>

      {message && (
        <p className="mt-5 rounded-xl border border-[#D8C7B5] bg-[#FBF8F2] px-4 py-3 text-sm text-[#2F4057]">
          {message}
        </p>
      )}
    </div>
  );
}
