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

  const ticketResponse = await fetch(
    `${process.env.NEXT_PUBLIC_SITE_URL}/api/send-ticket`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: normalizedEmail,
        fullName: fullName.trim(),
        role,
      }),
    }
  );

  if (!ticketResponse.ok) {
    return NextResponse.json(
      { error: "Attendee was added, but ticket email could not be sent." },
      { status: 500 }
    );
  }

  await supabaseAdmin
    .from("registrations")
    .update({ ticket_sent: true })
    .eq("email", normalizedEmail);

  return NextResponse.json({ success: true });
}