"use client";

import { type FormEvent, useState } from "react";
import { supabase } from "../lib/supabase";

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

const instructorCategories = ["Instructor", "Staff", "Guest", "Other"];

function createConfirmationToken() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  if (
    typeof crypto !== "undefined" &&
    typeof crypto.getRandomValues === "function"
  ) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);

    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;

    const hex = Array.from(bytes, (byte) =>
      byte.toString(16).padStart(2, "0")
    ).join("");

    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(
      12,
      16
    )}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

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

  const yearOptions = role === "Student" ? studentYears : instructorCategories;

  function showMessage(
    message: string,
    type: "success" | "warning" | "error" | "info" = "info"
  ) {
    setSuccessMessage(message);
    setMessageType(type);
  }

  function handleRoleChange(nextRole: string) {
    setRole(nextRole);
    setYear("");
    setErrors((prev) => ({
      ...prev,
      year: "",
    }));
  }

  function resetResendState() {
    setCanResendConfirmation(false);
    setResendEmail("");
  }

  async function sendConfirmationEmail({
    targetEmail,
    targetName,
    token,
  }: {
    targetEmail: string;
    targetName: string;
    token: string;
  }) {
    return fetchWithTimeout("/api/send-confirmation", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: targetEmail,
        fullName: targetName,
        token,
      }),
    });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();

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
    } else if (
      role === "Student" &&
      !normalizedEmail.endsWith("@bau.edu.lb") &&
      normalizedEmail !== "nashitaleen@gmail.com"
    ) {
      newErrors.email = "Please use your BAU email address.";
    }

    const phoneDigits = normalizedPhone.replace(/\D/g, "");

    if (!normalizedPhone) {
      newErrors.phone = "Phone number is required.";
    } else if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      newErrors.phone = "Please enter a valid phone number.";
    }

    if (!department) {
      newErrors.department = "Please select your department.";
    }

    if (!year) {
      newErrors.year =
        role === "Student"
          ? "Please select your year."
          : "Please select your category.";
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
      const confirmationToken = createConfirmationToken();

      const confirmationExpiresAt = new Date(
        Date.now() + 24 * 60 * 60 * 1000
      ).toISOString();

      const { error } = await supabase.from("registrations").insert([
        {
          full_name: fullName.trim(),
          email: normalizedEmail,
          phone: normalizedPhone,
          department,
          year,
          role,
          status: "pending",
          confirmation_token: confirmationToken,
          confirmation_expires_at: confirmationExpiresAt,
          ticket_sent: false,
        },
      ]);

      if (error) {
        if (error.code === "23505") {
          const { data: existingRegistration, error: fetchExistingError } =
            await supabase
              .from("registrations")
              .select("*")
              .eq("email", normalizedEmail)
              .single();

          if (fetchExistingError || !existingRegistration) {
            console.error(fetchExistingError);
            showMessage("Something went wrong. Please try again.", "error");
            return;
          }

          if (existingRegistration.status === "confirmed") {
            setErrors((prev) => ({
              ...prev,
              email: "You are already registered for this event.",
            }));
            setSuccessMessage("");
            resetResendState();
            return;
          }

          const isExpired =
            existingRegistration.confirmation_expires_at &&
            new Date(existingRegistration.confirmation_expires_at) < new Date();

          if (!isExpired) {
            setResendEmail(normalizedEmail);
            setCanResendConfirmation(true);
            showMessage(
              "You already registered. Please check your email to confirm your registration. If you cannot find the email, you can resend it below.",
              "warning"
            );
            return;
          }

          const newConfirmationToken = createConfirmationToken();
          const newConfirmationExpiresAt = new Date(
            Date.now() + 24 * 60 * 60 * 1000
          ).toISOString();

          const { error: updateError } = await supabase
            .from("registrations")
            .update({
              full_name: fullName.trim(),
              phone: normalizedPhone,
              department,
              year,
              role,
              confirmation_token: newConfirmationToken,
              confirmation_expires_at: newConfirmationExpiresAt,
              status: "pending",
            })
            .eq("email", normalizedEmail);

          if (updateError) {
            console.error(updateError);
            showMessage("Something went wrong. Please try again.", "error");
            resetResendState();
            return;
          }

          let resendResponse: Response;

          try {
            resendResponse = await sendConfirmationEmail({
              targetEmail: normalizedEmail,
              targetName: fullName.trim(),
              token: newConfirmationToken,
            });
          } catch (emailError) {
            console.error("Confirmation email timeout/error:", emailError);
            setResendEmail(normalizedEmail);
            setCanResendConfirmation(true);
            showMessage(
              "Your registration was updated, but the confirmation email took too long to send. You can try resending it below.",
              "error"
            );
            return;
          }

          if (!resendResponse.ok) {
            setResendEmail(normalizedEmail);
            setCanResendConfirmation(true);
            showMessage(
              "Your registration was updated, but the confirmation email could not be sent. You can try resending it below.",
              "error"
            );
            return;
          }

          showMessage(
            "Your previous confirmation link expired. We sent you a new confirmation email.",
            "success"
          );
          resetResendState();
          return;
        }

        console.error(error);
        showMessage("Something went wrong. Please try again.", "error");
        resetResendState();
        return;
      }

      let emailResponse: Response;

      try {
        emailResponse = await sendConfirmationEmail({
          targetEmail: normalizedEmail,
          targetName: fullName.trim(),
          token: confirmationToken,
        });
      } catch (emailError) {
        console.error("Confirmation email timeout/error:", emailError);
        setResendEmail(normalizedEmail);
        setCanResendConfirmation(true);
        showMessage(
          "Your registration was saved, but the confirmation email took too long to send. You can try resending it below.",
          "error"
        );
        return;
      }

      if (!emailResponse.ok) {
        setResendEmail(normalizedEmail);
        setCanResendConfirmation(true);
        showMessage(
          "Your registration was saved, but the confirmation email could not be sent. You can try resending it below.",
          "error"
        );
        return;
      }

      showMessage(
        "Please check your email to confirm your registration.",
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

      const result = await response.json();

      if (!response.ok) {
        showMessage(
          result.error ||
            "Could not resend confirmation email. Please try again.",
          "error"
        );
        return;
      }

      showMessage(
        result.message || "We sent you another confirmation email.",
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
      className="border-t border-[#D8C7B5] bg-[#EAE0D5] px-4 py-12 md:px-6 md:py-28"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 overflow-hidden rounded-[28px] border border-[#D8C7B5] bg-[#F7F1EA] shadow-[0_20px_60px_rgba(61,43,31,0.08)] lg:grid-cols-2">
        <div className="hidden px-8 py-12 md:px-12 md:py-16 lg:block">
          <p className="mb-20 text-xs text-[#B79B7B]">BAU campus</p>

          <h2 className="font-serif text-5xl leading-tight text-[#3D2B1F]">
            Join us. Be part of what’s next.
          </h2>

          <div className="mt-12 space-y-8 text-[#3D2B1F]">
            <div>
              <p className="font-semibold">June 24, 2026</p>
              <p className="text-sm text-[#5C4A3D]">10:00 AM</p>
            </div>

            <div>
              <p className="font-semibold">Beirut Arab University</p>
              <p className="text-sm text-[#5C4A3D]">
                Beirut Campus · Ali Rached Hall
              </p>
            </div>

            <div>
              <p className="font-semibold">All BAU students</p>
              <p className="text-sm text-[#5C4A3D]">
                Open to every department and year
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#FBF8F3] px-5 py-8 md:px-12 md:py-16">
          <div className="-mx-5 -mt-8 mb-6 bg-[#F7F1EA] px-5 py-7 md:-mx-12 md:px-12 md:py-10 lg:mx-0 lg:mb-0 lg:mt-0 lg:bg-transparent lg:px-0 lg:py-0">
            <p className="mb-3 text-xs uppercase tracking-[0.35em] text-[#9B7653]">
              Register Your Spot
            </p>

            <h3 className="font-serif text-4xl text-[#3D2B1F]">
              Save your seat
            </h3>
          </div>

          <p className="mt-4 max-w-md text-sm leading-6 text-[#5C4A3D]">
            Complete the short form and we will keep your place for the event.
          </p>

<form onSubmit={handleSubmit} className="mt-6 space-y-4 md:mt-8 md:space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Registering as
              </label>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleRoleChange("Student")}
                  className={`rounded-full border px-4 py-3 text-sm font-medium transition ${
                    role === "Student"
                      ? "border-[#3D2B1F] bg-[#3D2B1F] text-[#F5EFE8]"
                      : "border-[#D8C7B5] bg-[#F7F1EA] text-[#3D2B1F] hover:border-[#3D2B1F]"
                  }`}
                >
                  Student
                </button>

                <button
                  type="button"
                  onClick={() => handleRoleChange("Instructor")}
                  className={`rounded-full border px-4 py-3 text-sm font-medium transition ${
                    role === "Instructor"
                      ? "border-[#3D2B1F] bg-[#3D2B1F] text-[#F5EFE8]"
                      : "border-[#D8C7B5] bg-[#F7F1EA] text-[#3D2B1F] hover:border-[#3D2B1F]"
                  }`}
                >
                  Instructor
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Full name
              </label>
              <input
                type="text"
                placeholder="Your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-[#D8C7B5] bg-[#F7F1EA] px-4 py-3 md:py-4 outline-none focus:border-[#9B7653]"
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
                placeholder="name@bau.edu.lb"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setCanResendConfirmation(false);
                  setResendEmail("");
                }}
                className="w-full rounded-xl border border-[#D8C7B5] bg-[#F7F1EA] px-4 py-3 md:py-4 outline-none focus:border-[#9B7653]"
              />
              {errors.email && (
                <p className="mt-2 text-sm text-red-700">{errors.email}</p>
              )}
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
                className="w-full rounded-xl border border-[#D8C7B5] bg-[#F7F1EA] px-4 py-3 md:py-4 outline-none focus:border-[#9B7653]"
              />
              {errors.phone && (
                <p className="mt-2 text-sm text-red-700">{errors.phone}</p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Department
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-xl border border-[#D8C7B5] bg-[#F7F1EA] px-4 py-3 md:py-4 outline-none focus:border-[#9B7653]"
              >
                <option value="" disabled hidden>Select department</option>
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

            <div>
              <label className="mb-2 block text-sm font-medium">
                {role === "Student" ? "Year" : "Category"}
              </label>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full rounded-xl border border-[#D8C7B5] bg-[#F7F1EA] px-4 py-3 md:py-4 outline-none focus:border-[#9B7653]"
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
              {errors.year && (
                <p className="mt-2 text-sm text-red-700">{errors.year}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center gap-3 rounded-full border border-[#3D2B1F] bg-[#3D2B1F] px-6 py-3.5 text-sm font-semibold uppercase tracking-wide text-[#F5EFE8] shadow-md transition duration-300 hover:scale-105 hover:bg-[#5C4A3D] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:scale-100 md:py-4"
            >
              {isSubmitting && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#F5EFE8]/40 border-t-[#F5EFE8]" />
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
                    : "border-[#B79B7B] bg-[#F7F1EA] text-[#3D2B1F]"
                }`}
              >
                <p>{successMessage}</p>

                {canResendConfirmation && (
                  <button
                    type="button"
                    onClick={handleResendConfirmation}
                    disabled={isResending || isSubmitting}
                    className="mt-3 inline-flex items-center justify-center gap-2 rounded-full border border-current px-5 py-2 text-xs font-semibold uppercase tracking-wide transition hover:bg-[#3D2B1F] hover:text-[#F5EFE8] disabled:cursor-not-allowed disabled:opacity-60"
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

            <p className="text-center text-xs text-[#7A6758]">
              Spots are limited. Register early.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}