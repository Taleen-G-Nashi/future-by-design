import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const tokenValue = formData.get("token");
    const emailValue = formData.get("email");

    const token = typeof tokenValue === "string" ? tokenValue : "";
    const email =
      typeof emailValue === "string"
        ? emailValue.trim().toLowerCase()
        : "";

    const baseUrl = new URL(request.url).origin;

    if (!token) {
      return NextResponse.redirect(`${baseUrl}/confirm?error=invalid`);
    }

    const { data: registration, error: fetchError } = await supabaseAdmin
      .from("registrations")
      .select("*")
      .eq("confirmation_token", token)
      .maybeSingle();

    if (fetchError) {
      console.error("Confirm registration fetch error:", fetchError);

      return NextResponse.redirect(`${baseUrl}/confirm?error=server`);
    }

    if (!registration) {
      if (email) {
        const { data: existingRegistration } = await supabaseAdmin
          .from("registrations")
          .select("*")
          .eq("email", email)
          .maybeSingle();

        if (existingRegistration?.status === "confirmed") {
          return NextResponse.redirect(
            `${baseUrl}/confirm?email=${encodeURIComponent(email)}&already=1`
          );
        }
      }

      return NextResponse.redirect(
        `${baseUrl}/confirm?token=${encodeURIComponent(
          token
        )}&email=${encodeURIComponent(email)}`
      );
    }

    const isExpired =
      registration.confirmation_expires_at &&
      new Date(registration.confirmation_expires_at) < new Date();

    if (isExpired && registration.status !== "confirmed") {
      return NextResponse.redirect(
        `${baseUrl}/confirm?token=${encodeURIComponent(
          token
        )}&email=${encodeURIComponent(registration.email)}&expired=1`
      );
    }

    if (registration.status === "confirmed") {
      return NextResponse.redirect(
        `${baseUrl}/confirm?token=${encodeURIComponent(
          token
        )}&email=${encodeURIComponent(registration.email)}&already=1`
      );
    }

    const { error: updateError } = await supabaseAdmin
      .from("registrations")
      .update({
        status: "confirmed",
        confirmed_at: new Date().toISOString(),
      })
      .eq("id", registration.id);

    if (updateError) {
      console.error("Confirm registration update error:", updateError);

      return NextResponse.redirect(
        `${baseUrl}/confirm?token=${encodeURIComponent(
          token
        )}&email=${encodeURIComponent(registration.email)}&error=server`
      );
    }

    return NextResponse.redirect(
      `${baseUrl}/confirm?token=${encodeURIComponent(
        token
      )}&email=${encodeURIComponent(registration.email)}&confirmed=1`
    );
  } catch (error) {
    console.error("Confirm registration route error:", error);

    const baseUrl = new URL(request.url).origin;

    return NextResponse.redirect(`${baseUrl}/confirm?error=server`);
  }
}