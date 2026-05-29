import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const isAuthorized = cookieStore.get("admin-auth")?.value === "true";

  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { fullName, email, department, year, role } = await request.json();

  const normalizedEmail = email.trim().toLowerCase();

  const { error } = await supabaseAdmin.from("registrations").insert([
    {
      full_name: fullName.trim(),
      email: normalizedEmail,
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