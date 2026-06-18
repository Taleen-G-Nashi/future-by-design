import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const adminCookieName = "admin-auth";

function getSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD;

  if (!secret) {
    throw new Error("Admin session secret is not configured.");
  }

  return secret;
}

export function createAdminSessionValue() {
  const issuedAt = Date.now().toString();
  const signature = createHmac("sha256", getSecret())
    .update(issuedAt)
    .digest("hex");

  return `${issuedAt}.${signature}`;
}

export function isValidAdminSession(value?: string) {
  if (!value) return false;

  const [issuedAt, signature] = value.split(".");

  if (!issuedAt || !signature) return false;

  const issuedAtNumber = Number(issuedAt);
  const maxAgeMs = 6 * 60 * 60 * 1000;

  if (!Number.isFinite(issuedAtNumber) || Date.now() - issuedAtNumber > maxAgeMs) {
    return false;
  }

  const expectedSignature = createHmac("sha256", getSecret())
    .update(issuedAt)
    .digest("hex");

  const signatureBuffer = Buffer.from(signature, "hex");
  const expectedBuffer = Buffer.from(expectedSignature, "hex");

  return (
    signatureBuffer.length === expectedBuffer.length &&
    timingSafeEqual(signatureBuffer, expectedBuffer)
  );
}

export async function isAdminAuthorized() {
  const cookieStore = await cookies();
  return isValidAdminSession(cookieStore.get(adminCookieName)?.value);
}

export { adminCookieName };
