"use client";

import { type FormEvent, useState } from "react";

const departments = [
  "Architecture",
  "Business",
  "Engineering",
  "Law & Political Science",
  "Human Sciences",
  "Health Sciences",
  "Pharmacy",
  "Medicine",
  "Science",
  "Dentistry",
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
  Guest: ["Guest"],
  Other: ["Other"],
};

const yearFieldByRole: Record<
  string,
  {
    label: string;
    placeholder: string;
    error: string;
  }
> = {
  Student: {
    label: "Year",
    placeholder: "Select year",
    error: "Please select your year.",
  },
  Alumni: {
    label: "Graduation year",
    placeholder: "Select graduation year",
    error: "Please select your graduation year.",
  },
  "BAU Faculty & Staff": {
    label: "Academic title / position",
    placeholder: "Select academic title / position",
    error: "Please select your academic title or position.",
  },
};

const rolesWithAcademicFields = ["Student", "Alumni", "BAU Faculty & Staff"];

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs = 12000
) {
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

async function readJsonResponse(response: Response) {
  const contentType = response.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    return {};
  }

  return response.json();
}

export default function Register() {
  const [role, setRole] = useState("Student");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");

  const [errors, setErrors] = useState({
    fullName: "",
    email: "",
    phone: "",
    department: "",
    year: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [messageType, setMessageType] = useState<
    "success" | "warning" | "error" | "info"
  >("info");
  const [canResendConfirmation, setCanResendConfirmation] = useState(false);
  const [resendEmail, setResendEmail] = useState("");

  const showAcademicFields = rolesWithAcademicFields.includes(role);
  const yearOptions = yearOptionsByRole[role] || ["Other"];
  const yearField = yearFieldByRole[role];

  function showMessage(
    message: string,
    type: "success" | "warning" | "error" | "info" = "info"
  ) {
    setSuccessMessage(message);
    setMessageType(type);
  }

  function handleRoleChange(nextRole: string) {
    setRole(nextRole);
    setDepartment("");
    setYear("");
    setErrors((prev) => ({
      ...prev,
      department: "",
      year: "",
    }));
  }

  function resetResendState() {
    setCanResendConfirmation(false);
    setResendEmail("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();
    const submittedDepartment = showAcademicFields ? department : "N/A";
    const submittedYear = showAcademicFields ? year : role;

    const newErrors = {
      fullName: "",
      email: "",
      phone: "",
      department: "",
      year: "",
    };

    if (!fullName.trim()) {
      newErrors.fullName = "Full name is required.";
    }

    if (!normalizedEmail) {
      newErrors.email = "Email address is required.";
    }

    const phoneDigits = normalizedPhone.replace(/\D/g, "");

    if (!normalizedPhone) {
      newErrors.phone = "Phone number is required.";
    } else if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      newErrors.phone = "Please enter a valid phone number.";
    }

    if (showAcademicFields && !department) {
      newErrors.department = "Please select your faculty.";
    }

    if (showAcademicFields && !year) {
      newErrors.year = yearField?.error || "Please select a value.";
    }

    setErrors(newErrors);

    const hasErrors = Object.values(newErrors).some((error) => error !== "");

    if (hasErrors) {
      setSuccessMessage("");
      resetResendState();
      return;
    }

    setIsSubmitting(true);
    setSuccessMessage("");
    resetResendState();

    try {
      const response = await fetchWithTimeout("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName,
          email: normalizedEmail,
          phone: normalizedPhone,
          department: submittedDepartment,
          year: submittedYear,
          role,
        }),
      });

      const result = await readJsonResponse(response);

      if (!response.ok || response.status === 202) {
        setResendEmail(normalizedEmail);
        setCanResendConfirmation(Boolean(result.canResend));
        showMessage(
          result.error ||
            result.message ||
            "Could not complete registration. Please refresh the page and try again.",
          result.status === "confirmed"
            ? "info"
            : response.status === 409 || response.status === 202
            ? "warning"
            : "error"
        );
        return;
      }

      showMessage(
        result.message ||
          "Please check your email to confirm your registration. If you do not see it, please check your junk or spam folder.",
        "success"
      );
      resetResendState();

      setFullName("");
      setEmail("");
      setPhone("");
      setDepartment("");
      setYear("");
      setRole("Student");
    } catch (unexpectedError) {
      console.error("Registration unexpected error:", unexpectedError);
      if (unexpectedError instanceof DOMException && unexpectedError.name === "AbortError") {
        setResendEmail(normalizedEmail);
        setCanResendConfirmation(true);
        showMessage(
          "Your registration request took too long. If your registration was saved, you can try resending the confirmation email below.",
          "error"
        );
        return;
      }

      showMessage("Something went wrong. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResendConfirmation() {
    const targetEmail = resendEmail || email.trim().toLowerCase();

    if (!targetEmail) {
      setErrors((prev) => ({
        ...prev,
        email: "Email address is required.",
      }));
      return;
    }

    setIsResending(true);
    setSuccessMessage("");

    try {
      const response = await fetchWithTimeout("/api/resend-confirmation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: targetEmail,
        }),
      });

      const result = await readJsonResponse(response);

      if (!response.ok) {
        showMessage(
          result.error ||
            "Could not resend confirmation email. Please try again.",
          "error"
        );
        return;
      }

      showMessage(
        result.message ||
          "We sent you another confirmation email. If you do not see it, please check your junk or spam folder.",
        result.status === "confirmed" ? "info" : "success"
      );

      setCanResendConfirmation(false);
      setResendEmail("");
    } catch (error) {
      console.error("Resend confirmation timeout/error:", error);
      showMessage(
        "The resend request took too long. Please try again.",
        "error"
      );
    } finally {
      setIsResending(false);
    }
  }

  return (
    <section
      id="register"
      className="border-t border-[#D8C7B5] bg-[#F8F5EF] px-4 py-12 md:px-6 md:py-28"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 overflow-hidden rounded-[28px] border border-[#D8C7B5] bg-[#FBF8F2] shadow-[0_20px_60px_rgba(11,55,109,0.06)] lg:grid-cols-2">
        <div className="hidden bg-[#F1E8DC] px-8 py-12 md:px-12 md:py-16 lg:block">
          <p className="mb-20 text-xs text-[#B8860B]">BAU campus</p>

          <h2 className="font-serif text-5xl leading-tight text-[#0B376D]">
            Join us. Be part of what’s next.
          </h2>

          <div className="mt-12 space-y-8 text-[#0B376D]">
            <div>
              <p className="font-semibold">June 24, 2026</p>
              <p className="text-sm text-[#2F4057]">10:00 AM</p>
            </div>

            <div>
              <p className="font-semibold">Beirut Arab University</p>
              <p className="text-sm text-[#2F4057]">
                Beirut Campus · Jamal Abdul Nasser Hall
              </p>
            </div>

            <div>
              <p className="font-semibold">BAU community</p>
              <p className="text-sm text-[#2F4057]">
                Open to students, alumni, guests, and BAU faculty & staff
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#FBF8F2] px-5 py-8 md:border-l md:border-[#D8C7B5] md:px-12 md:py-16">
          <div className="-mx-5 -mt-8 mb-6 bg-[#FBF8F2] px-5 py-7 md:-mx-12 md:px-12 md:py-10 lg:mx-0 lg:mb-0 lg:mt-0 lg:bg-transparent lg:px-0 lg:py-0">
            <p className="mb-3 text-xs uppercase tracking-[0.35em] text-[#B8860B]">
              Register Your Spot
            </p>

            <h3 className="font-serif text-4xl text-[#0B376D]">
              Save your seat
            </h3>
          </div>

          <p className="mt-4 max-w-md text-sm leading-6 text-[#2F4057]">
            Complete the short form and we will keep your place for the event.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-6 space-y-4 md:mt-8 md:space-y-5"
          >
            <div className="grid gap-4 md:grid-cols-2 md:gap-5">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Full name
                </label>
                <input
                  type="text"
                  placeholder="Your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-[#D8C7B5] bg-[#FBF8F2] px-4 py-3 outline-none focus:border-[#B8860B] md:py-4"
                />
                {errors.fullName && (
                  <p className="mt-2 text-sm text-red-700">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Email address
                </label>
                <input
                  type="email"
                  placeholder="name@gmail.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setCanResendConfirmation(false);
                    setResendEmail("");
                  }}
                  className="w-full rounded-xl border border-[#D8C7B5] bg-[#FBF8F2] px-4 py-3 outline-none focus:border-[#B8860B] md:py-4"
                />
                {errors.email && (
                  <p className="mt-2 text-sm text-red-700">{errors.email}</p>
                )}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Phone number
              </label>
              <input
                type="tel"
                inputMode="tel"
                placeholder="+961 03 123 456"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-[#D8C7B5] bg-[#FBF8F2] px-4 py-3 outline-none focus:border-[#B8860B] md:py-4"
              />
              {errors.phone && (
                <p className="mt-2 text-sm text-red-700">{errors.phone}</p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Category
              </label>
              <select
                value={role}
                onChange={(e) => handleRoleChange(e.target.value)}
                className="w-full rounded-xl border border-[#D8C7B5] bg-[#FBF8F2] px-4 py-3 outline-none focus:border-[#B8860B] md:py-4"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {showAcademicFields && (
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Faculty
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full rounded-xl border border-[#D8C7B5] bg-[#FBF8F2] px-4 py-3 outline-none focus:border-[#B8860B] md:py-4"
                >
                  <option value="" disabled hidden>Select faculty</option>
                  {departments.map((departmentOption) => (
                    <option key={departmentOption} value={departmentOption}>
                      {departmentOption}
                    </option>
                  ))}
                </select>
                {errors.department && (
                  <p className="mt-2 text-sm text-red-700">
                    {errors.department}
                  </p>
                )}
              </div>
            )}

            {showAcademicFields && (
              <div>
                <label className="mb-2 block text-sm font-medium">
                  {yearField?.label}
                </label>
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full rounded-xl border border-[#D8C7B5] bg-[#FBF8F2] px-4 py-3 outline-none focus:border-[#B8860B] md:py-4"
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
                {errors.year && (
                  <p className="mt-2 text-sm text-red-700">{errors.year}</p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center gap-3 rounded-full border border-[#B8860B] bg-[#B8860B] px-6 py-3.5 text-sm font-semibold uppercase tracking-wide text-[#FFF9F0] shadow-md transition duration-300 hover:scale-105 hover:bg-[#9A6B08] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:scale-100 md:py-4"
            >
              {isSubmitting && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#FFF9F0]/40 border-t-[#FFF9F0]" />
              )}
              <span>{isSubmitting ? "Registering..." : "Register Now"}</span>
            </button>

            {successMessage && (
              <div
                className={`rounded-xl border px-4 py-3 text-center text-sm ${
                  messageType === "success"
                    ? "border-[#B7D8BC] bg-[#E7F3E8] text-[#2F6B3F]"
                    : messageType === "warning"
                    ? "border-[#E6C56A] bg-[#FFF4D8] text-[#8A5A00]"
                    : messageType === "error"
                    ? "border-[#E0A09A] bg-[#F8E2E0] text-[#8A2F25]"
                    : "border-[#B8860B] bg-[#FBF8F2] text-[#0B376D]"
                }`}
              >
                <p>{successMessage}</p>

                {canResendConfirmation && (
                  <button
                    type="button"
                    onClick={handleResendConfirmation}
                    disabled={isResending || isSubmitting}
                    className="mt-3 inline-flex items-center justify-center gap-2 rounded-full border border-current px-5 py-2 text-xs font-semibold uppercase tracking-wide transition hover:bg-[#0B376D] hover:text-[#FFF9F0] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isResending && (
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    )}
                    <span>
                      {isResending
                        ? "Resending..."
                        : "Resend confirmation email"}
                    </span>
                  </button>
                )}
              </div>
            )}

            <p className="text-center text-xs text-[#5E6470]">
              Spots are limited. Register early.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
