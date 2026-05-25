import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const isAuthorized = cookieStore.get("admin-auth")?.value === "true";

  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { registrationId } = await request.json();

  const { data: registration, error: fetchError } = await supabaseAdmin
    .from("registrations")
    .select("*")
    .eq("id", registrationId)
    .single();

  if (fetchError || !registration) {
    return NextResponse.json(
      { error: "Registration not found." },
      { status: 404 }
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
        email: registration.email,
        fullName: registration.full_name,
        role: registration.role,
      }),
    }
  );

  if (!ticketResponse.ok) {
    const ticketError = await ticketResponse.json();
    console.error("Ticket resend error:", ticketError);

    return NextResponse.json(
      {
        error:
          ticketError?.error?.message ||
          ticketError?.error ||
          "Ticket email could not be sent.",
      },
      { status: 500 }
    );
  }

  await supabaseAdmin
    .from("registrations")
    .update({ ticket_sent: true })
    .eq("id", registrationId);

  return NextResponse.json({ success: true });
}