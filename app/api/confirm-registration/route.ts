import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../../lib/db/supabaseAdmin";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const tokenValue = formData.get("token");
    const emailValue = formData.get("email");

    const token = typeof tokenValue === "string" ? tokenValue : "";
    const email =
      typeof emailValue === "string" ? emailValue.trim().toLowerCase() : "";

    const baseUrl = new URL(request.url).origin;

    if (!token || !email) {
      return NextResponse.redirect(
        `${baseUrl}/confirm?email=${encodeURIComponent(email)}&error=invalid`,
        303
      );
    }

    const { data: registration, error: fetchError } = await supabaseAdmin
      .from("registrations")
      .select("*")
      .eq("confirmation_token", token)
      .eq("email", email)
      .maybeSingle();

    if (fetchError) {
      console.error("Confirm registration fetch error:", fetchError);

      return NextResponse.redirect(
        `${baseUrl}/confirm?email=${encodeURIComponent(email)}&error=server`,
        303
      );
    }

    if (!registration) {
      if (email) {
        const { data: existingRegistration, error: existingError } =
          await supabaseAdmin
            .from("registrations")
            .select("*")
            .eq("email", email)
            .maybeSingle();

        if (existingError) {
          console.error("Existing registration fetch error:", existingError);
        }

        if (existingRegistration?.status === "confirmed") {
          return NextResponse.redirect(
            `${baseUrl}/confirm?email=${encodeURIComponent(email)}&already=1`,
            303
          );
        }
      }

      return NextResponse.redirect(
        `${baseUrl}/confirm?email=${encodeURIComponent(email)}&error=not-found`,
        303
      );
    }

    const isExpired =
      registration.confirmation_expires_at &&
      new Date(registration.confirmation_expires_at) < new Date();

    if (isExpired && registration.status !== "confirmed") {
      return NextResponse.redirect(
        `${baseUrl}/confirm?email=${encodeURIComponent(
          registration.email
        )}&expired=1`,
        303
      );
    }

    if (registration.status === "confirmed") {
      return NextResponse.redirect(
        `${baseUrl}/confirm?email=${encodeURIComponent(
          registration.email
        )}&already=1`,
        303
      );
    }

    const { error: updateError } = await supabaseAdmin
      .from("registrations")
      .update({
        status: "confirmed",
        confirmed_at: new Date().toISOString(),
        confirmation_token: null,
        confirmation_expires_at: null,
      })
      .eq("id", registration.id);

    if (updateError) {
      console.error("Confirm registration update error:", updateError);

      return NextResponse.redirect(
        `${baseUrl}/confirm?email=${encodeURIComponent(
          registration.email
        )}&error=server`,
        303
      );
    }

    return NextResponse.redirect(
      `${baseUrl}/confirm?email=${encodeURIComponent(
        registration.email
      )}&confirmed=1`,
      303
    );
  } catch (error) {
    console.error("Confirm registration route error:", error);

    const baseUrl = new URL(request.url).origin;

    return NextResponse.redirect(`${baseUrl}/confirm?error=server`, 303);
  }
}
