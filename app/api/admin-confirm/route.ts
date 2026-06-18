import { NextResponse } from "next/server";
import { isAdminAuthorized } from "../../../lib/auth/adminAuth";
import { supabaseAdmin } from "../../../lib/db/supabaseAdmin";

export async function POST(request: Request) {
  const isAuthorized = await isAdminAuthorized();

  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { registrationId } = await request.json();

  const { data, error } = await supabaseAdmin
    .from("registrations")
    .update({
      status: "confirmed",
      confirmed_at: new Date().toISOString(),
      confirmation_token: null,
      confirmation_expires_at: null,
      ticket_sent: false,
    })
    .eq("id", registrationId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("Admin confirm error:", error);

    return NextResponse.json(
      { error: error?.message || "Registration not found." },
      { status: error ? 500 : 404 }
    );
  }

  return NextResponse.json({
    success: true,
    message:
      "Attendee confirmed. Ticket will be sent later once tickets are released.",
  });
}
