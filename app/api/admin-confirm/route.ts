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

  const { error } = await supabaseAdmin
    .from("registrations")
    .update({
      status: "confirmed",
      confirmed_at: new Date().toISOString(),
      confirmation_token: null,
      confirmation_expires_at: null,
      ticket_sent: false,
    })
    .eq("id", registrationId);

  if (error) {
    console.error("Admin confirm error:", error);

    return NextResponse.json(
      { error: error.message || "Could not confirm attendee." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    message:
      "Attendee confirmed. Ticket will be sent later once tickets are released.",
  });
}