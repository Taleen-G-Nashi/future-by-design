"use client";

import { useState, type FormEvent } from "react";

const departments = [
  "Architecture",
  "Business",
  "Engineering",
  "Law",
  "Health Sciences",
  "Arts and Sciences",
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

const nonStudentCategories = ["Instructor", "Staff", "Guest", "Other"];

export default function AdminAddAttendee() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");
  const [role, setRole] = useState("Student");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const yearOptions = role === "Student" ? studentYears : nonStudentCategories;

  function handleRoleChange(nextRole: string) {
    setRole(nextRole);
    setYear("");
  }

  async function handleAdd(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    const response = await fetch("/api/admin-add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fullName,
        email,
        phone,
        department,
        year,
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
    <div className="mt-12 rounded-3xl border border-[#D8C7B5] bg-[#F7F1EA] p-6">
      <p className="mb-3 text-xs uppercase tracking-[0.35em] text-[#9B7653]">
        Manual Entry
      </p>

      <h2 className="font-serif text-4xl text-[#3D2B1F]">Add Attendee</h2>

      <form onSubmit={handleAdd} className="mt-8 grid gap-5 md:grid-cols-2">
        <input
          type="text"
          placeholder="Full name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
          className="rounded-xl border border-[#D8C7B5] bg-[#FBF8F3] px-4 py-4 outline-none focus:border-[#9B7653]"
        />

        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="rounded-xl border border-[#D8C7B5] bg-[#FBF8F3] px-4 py-4 outline-none focus:border-[#9B7653]"
        />

        <input
          type="tel"
          inputMode="tel"
          placeholder="Phone number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
          className="rounded-xl border border-[#D8C7B5] bg-[#FBF8F3] px-4 py-4 outline-none focus:border-[#9B7653]"
        />

        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          required
          className="rounded-xl border border-[#D8C7B5] bg-[#FBF8F3] px-4 py-4 outline-none focus:border-[#9B7653]"
        >
          <option value="" disabled hidden>Select department</option>
          {departments.map((departmentOption) => (
            <option key={departmentOption} value={departmentOption}>
              {departmentOption}
            </option>
          ))}
        </select>

        <select
          value={year}
          onChange={(e) => setYear(e.target.value)}
          required
          className="rounded-xl border border-[#D8C7B5] bg-[#FBF8F3] px-4 py-4 outline-none focus:border-[#9B7653]"
        >
          <option value="" disabled hidden>
            {role === "Student" ? "Select year" : "Select category"}
          </option>
          {yearOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>

        <select
          value={role}
          onChange={(e) => handleRoleChange(e.target.value)}
          className="rounded-xl border border-[#D8C7B5] bg-[#FBF8F3] px-4 py-4 outline-none focus:border-[#9B7653]"
        >
          <option value="Student">Student</option>
          <option value="Instructor">Instructor</option>
          <option value="Guest">Guest</option>
        </select>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-3 rounded-full border border-[#3D2B1F] bg-[#3D2B1F] px-6 py-4 text-sm font-semibold uppercase tracking-wide text-[#F5EFE8] shadow-md disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#F5EFE8]/40 border-t-[#F5EFE8]" />
          )}
          <span>{loading ? "Adding..." : "Add Attendee"}</span>
        </button>
      </form>

      {message && (
        <p className="mt-5 rounded-xl border border-[#D8C7B5] bg-[#FBF8F3] px-4 py-3 text-sm">
          {message}
        </p>
      )}
    </div>
  );
}