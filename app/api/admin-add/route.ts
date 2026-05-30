import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const isAuthorized = cookieStore.get("admin-auth")?.value === "true";

  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { fullName, email, phone, department, year, role } =
    await request.json();

  const normalizedEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";

  const normalizedPhone = typeof phone === "string" ? phone.trim() : "";
  const phoneDigits = normalizedPhone.replace(/\D/g, "");

  if (!fullName?.trim()) {
    return NextResponse.json(
      { error: "Full name is required." },
      { status: 400 }
    );
  }

  if (!normalizedEmail) {
    return NextResponse.json(
      { error: "Email address is required." },
      { status: 400 }
    );
  }

  if (!normalizedPhone) {
    return NextResponse.json(
      { error: "Phone number is required." },
      { status: 400 }
    );
  }

  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    return NextResponse.json(
      { error: "Please enter a valid phone number." },
      { status: 400 }
    );
  }

  if (!department?.trim()) {
    return NextResponse.json(
      { error: "Department is required." },
      { status: 400 }
    );
  }

  if (!year) {
    return NextResponse.json(
      { error: "Year or category is required." },
      { status: 400 }
    );
  }

  const { error } = await supabaseAdmin.from("registrations").insert([
    {
      full_name: fullName.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      department: department.trim(),
      year,
      role,
      status: "confirmed",
      confirmation_token: null,
      confirmation_expires_at: null,
      confirmed_at: new Date().toISOString(),
      ticket_sent: false,
    },
  ]);

  if (error) {
    console.error("Admin add error:", error);

    if (error.code === "23505") {
      return NextResponse.json(
        { error: "This email is already registered." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: error.message || "Could not add attendee." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    message:
      "Attendee was added and confirmed. Ticket will be sent later once tickets are released.",
  });
}