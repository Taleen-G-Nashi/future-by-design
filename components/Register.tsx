"use client";

import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function Register() {
  const [role, setRole] = useState("Student");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");

  const [errors, setErrors] = useState({
    fullName: "",
    email: "",
    department: "",
    year: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const newErrors = {
      fullName: "",
      email: "",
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

    if (!department.trim()) {
      newErrors.department = "Department is required.";
    }

    if (!year) {
      newErrors.year = "Please select your year.";
    }

    setErrors(newErrors);

    const hasErrors = Object.values(newErrors).some((error) => error !== "");

    if (hasErrors) {
      setSuccessMessage("");
      return;
    }

    setIsSubmitting(true);
    setSuccessMessage("");

    const confirmationToken = crypto.randomUUID();

    const confirmationExpiresAt = new Date(
      Date.now() + 24 * 60 * 60 * 1000
    ).toISOString();

    const { error } = await supabase.from("registrations").insert([
      {
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        department: department.trim(),
        year,
        role,
        status: "pending",
        confirmation_token: confirmationToken,
        confirmation_expires_at: confirmationExpiresAt,
        ticket_sent: false,
      },
    ]);

    if (error) {
  console.error(error);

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
      return;
    }

    const isExpired =
      existingRegistration?.confirmation_expires_at &&
      new Date(existingRegistration.confirmation_expires_at) < new Date();

    if (!isExpired) {
      setIsSubmitting(false);
      setSuccessMessage(
        "You already registered. Please check your email to confirm your registration."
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
        department: department.trim(),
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
      setSuccessMessage("Something went wrong. Please try again.");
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
      setSuccessMessage(
        "Your registration was updated, but the confirmation email could not be sent. Please contact support."
      );
      return;
    }

    setSuccessMessage(
      "Your previous confirmation link expired. We sent you a new confirmation email."
    );

    return;
  }

  setIsSubmitting(false);
  setSuccessMessage("Something went wrong. Please try again.");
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
      setSuccessMessage(
        "Your registration was saved, but the confirmation email could not be sent. Please contact support."
      );
      return;
    }

    setSuccessMessage("Please check your email to confirm your registration.");

    setFullName("");
    setEmail("");
    setDepartment("");
    setYear("");
    setRole("Student");
  }

  return (
    <section
      id="register"
      className="px-6 py-28 border-t border-[#D8C7B5] bg-[#EAE0D5]"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 overflow-hidden rounded-[28px] border border-[#D8C7B5] bg-[#F7F1EA] shadow-[0_20px_60px_rgba(61,43,31,0.08)] lg:grid-cols-2">
        <div className="hidden lg:block px-8 py-12 md:px-12 md:py-16">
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
          <div className="-mx-8 -mt-12 mb-8 bg-[#F7F1EA] px-8 py-10 md:-mx-12 md:px-12 lg:mx-0 lg:mt-0 lg:mb-0 lg:bg-transparent lg:px-0 lg:py-0">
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
                  onClick={() => setRole("Student")}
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
                  onClick={() => setRole("Instructor")}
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
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#D8C7B5] bg-[#F7F1EA] px-4 py-4 outline-none focus:border-[#9B7653]"
              />
              {errors.email && (
                <p className="mt-2 text-sm text-red-700">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Department</label>
              <input
                type="text"
                placeholder="Architecture, Law, Business..."
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-xl border border-[#D8C7B5] bg-[#F7F1EA] px-4 py-4 outline-none focus:border-[#9B7653]"
              />
              {errors.department && (
                <p className="mt-2 text-sm text-red-700">
                  {errors.department}
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Year</label>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full rounded-xl border border-[#D8C7B5] bg-[#F7F1EA] px-4 py-4 outline-none focus:border-[#9B7653]"
              >
                <option value="">Select year</option>
                <option value="First year">First year</option>
                <option value="Second year">Second year</option>
                <option value="Third year">Third year</option>
                <option value="Fourth year">Fourth year</option>
                <option value="Fifth year">Fifth year</option>
                <option value="Graduate">Graduate</option>
              </select>
              {errors.year && (
                <p className="mt-2 text-sm text-red-700">{errors.year}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-full border border-[#3D2B1F] bg-[#3D2B1F] px-6 py-4 text-sm font-semibold uppercase tracking-wide text-[#F5EFE8] shadow-md transition duration-300 hover:scale-105 hover:bg-[#5C4A3D] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:scale-100"
            >
              {isSubmitting ? "Registering..." : "Register Now"}
            </button>

            {successMessage && (
              <p className="rounded-xl border border-[#B79B7B] bg-[#F7F1EA] px-4 py-3 text-center text-sm text-[#3D2B1F]">
                {successMessage}
              </p>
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