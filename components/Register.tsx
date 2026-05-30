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

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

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

    if (!email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (
      !email.toLowerCase().endsWith("@bau.edu.lb") &&
      email.toLowerCase() !== "nashitaleen@gmail.com"
    ) {
      newErrors.email = "Please use your BAU email address.";
    }

    const phoneDigits = phone.replace(/\D/g, "");

    if (!phone.trim()) {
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
      setCanResendConfirmation(false);
      setResendEmail("");
      return;
    }

    setIsSubmitting(true);
    setSuccessMessage("");
    setCanResendConfirmation(false);
    setResendEmail("");

    const confirmationToken = crypto.randomUUID();

    const confirmationExpiresAt = new Date(
      Date.now() + 24 * 60 * 60 * 1000
    ).toISOString();

    const { error } = await supabase.from("registrations").insert([
      {
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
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
        const { data: existingRegistration } = await supabase
          .from("registrations")
          .select("*")
          .eq("email", email.trim().toLowerCase())
          .single();

        if (existingRegistration?.status === "confirmed") {
          setIsSubmitting(false);
          setErrors((prev) => ({
            ...prev,
            email: "You are already registered for this event.",
          }));
          setSuccessMessage("");
          setCanResendConfirmation(false);
          setResendEmail("");
          return;
        }

        const isExpired =
          existingRegistration?.confirmation_expires_at &&
          new Date(existingRegistration.confirmation_expires_at) < new Date();

        if (!isExpired) {
          setIsSubmitting(false);
          setResendEmail(email.trim().toLowerCase());
          setCanResendConfirmation(true);
          showMessage(
            "You already registered. Please check your email to confirm your registration. If you cannot find the email, you can resend it below.",
            "warning"
          );
          return;
        }

        const newConfirmationToken = crypto.randomUUID();
        const newConfirmationExpiresAt = new Date(
          Date.now() + 24 * 60 * 60 * 1000
        ).toISOString();

        const { error: updateError } = await supabase
          .from("registrations")
          .update({
            full_name: fullName.trim(),
            phone: phone.trim(),
            department,
            year,
            role,
            confirmation_token: newConfirmationToken,
            confirmation_expires_at: newConfirmationExpiresAt,
            status: "pending",
          })
          .eq("email", email.trim().toLowerCase());

        if (updateError) {
          console.error(updateError);
          setIsSubmitting(false);
          showMessage("Something went wrong. Please try again.", "error");
          setCanResendConfirmation(false);
          setResendEmail("");
          return;
        }

        const resendResponse = await fetch("/api/send-confirmation", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            fullName: fullName.trim(),
            token: newConfirmationToken,
          }),
        });

        setIsSubmitting(false);

        if (!resendResponse.ok) {
          showMessage(
            "Your registration was updated, but the confirmation email could not be sent. Please contact support.",
            "error"
          );
          setCanResendConfirmation(false);
          setResendEmail("");
          return;
        }

        showMessage(
          "Your previous confirmation link expired. We sent you a new confirmation email.",
          "success"
        );
        setCanResendConfirmation(false);
        setResendEmail("");

        return;
      }

      console.error(error);
      setIsSubmitting(false);
      showMessage("Something went wrong. Please try again.", "error");
      setCanResendConfirmation(false);
      setResendEmail("");
      return;
    }

    const emailResponse = await fetch("/api/send-confirmation", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        fullName: fullName.trim(),
        token: confirmationToken,
      }),
    });

    setIsSubmitting(false);

    if (!emailResponse.ok) {
      showMessage(
        "Your registration was saved, but the confirmation email could not be sent. Please contact support.",
        "error"
      );
      setCanResendConfirmation(false);
      setResendEmail("");
      return;
    }

    showMessage("Please check your email to confirm your registration.", "success");
    setCanResendConfirmation(false);
    setResendEmail("");

    setFullName("");
    setEmail("");
    setPhone("");
    setDepartment("");
    setYear("");
    setRole("Student");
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

    const response = await fetch("/api/resend-confirmation", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: targetEmail,
      }),
    });

    const result = await response.json();

    setIsResending(false);

    if (!response.ok) {
      showMessage(
        result.error || "Could not resend confirmation email. Please try again.",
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
  }

  return (
    <section
      id="register"
      className="border-t border-[#D8C7B5] bg-[#EAE0D5] px-6 py-28"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 overflow-hidden rounded-[28px] border border-[#D8C7B5] bg-[#F7F1EA] shadow-[0_20px_60px_rgba(61,43,31,0.08)] lg:grid-cols-2">
        <div className="hidden px-8 py-12 md:px-12 md:py-16 lg:block">
          <p className="mb-20 text-xs text-[#B79B7B]">BAU campus</p>

          <h2 className="font-serif text-5xl leading-tight text-[#3D2B1F]">
            Join us. Be part of what’s next.
          </h2>

          <div className="mt-12 space-y-8 text-[#3D2B1F]">
            <div>
              <p className="font-semibold">June 18–19, 2025</p>
              <p className="text-sm text-[#5C4A3D]">Tentative date</p>
            </div>

            <div>
              <p className="font-semibold">Beirut Arab University</p>
              <p className="text-sm text-[#5C4A3D]">Beirut, Lebanon</p>
            </div>

            <div>
              <p className="font-semibold">All BAU students</p>
              <p className="text-sm text-[#5C4A3D]">
                Open to every department and year
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#FBF8F3] px-8 py-12 md:px-12 md:py-16">
          <div className="-mx-8 -mt-12 mb-8 bg-[#F7F1EA] px-8 py-10 md:-mx-12 md:px-12 lg:mx-0 lg:mb-0 lg:mt-0 lg:bg-transparent lg:px-0 lg:py-0">
            <p className="mb-3 text-xs uppercase tracking-[0.35em] text-[#9B7653]">
              Register Your Spot
            </p>

            <h3 className="font-serif text-4xl text-[#3D2B1F]">
              Save your seat
            </h3>
          </div>

          <p className="mt-4 max-w-md text-sm leading-6 text-[#5C4A3D]">
            Complete the short form and we will keep your place for the event
            conversation.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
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
              <label className="mb-2 block text-sm font-medium">Full name</label>
              <input
                type="text"
                placeholder="Your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-[#D8C7B5] bg-[#F7F1EA] px-4 py-4 outline-none focus:border-[#9B7653]"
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
                className="w-full rounded-xl border border-[#D8C7B5] bg-[#F7F1EA] px-4 py-4 outline-none focus:border-[#9B7653]"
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
                className="w-full rounded-xl border border-[#D8C7B5] bg-[#F7F1EA] px-4 py-4 outline-none focus:border-[#9B7653]"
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
                className="w-full rounded-xl border border-[#D8C7B5] bg-[#F7F1EA] px-4 py-4 outline-none focus:border-[#9B7653]"
              >
                <option value="">Select department</option>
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
                className="w-full rounded-xl border border-[#D8C7B5] bg-[#F7F1EA] px-4 py-4 outline-none focus:border-[#9B7653]"
              >
                <option value="">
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
              className="inline-flex w-full items-center justify-center gap-3 rounded-full border border-[#3D2B1F] bg-[#3D2B1F] px-6 py-4 text-sm font-semibold uppercase tracking-wide text-[#F5EFE8] shadow-md transition duration-300 hover:scale-105 hover:bg-[#5C4A3D] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:scale-100"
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
                      {isResending ? "Resending..." : "Resend confirmation email"}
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