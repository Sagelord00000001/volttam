import { SignJWT, jwtVerify } from "jose";

const PURPOSE = "newsletter_unsubscribe";

function getSecret(): Uint8Array {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters for unsubscribe links.");
  }
  return new TextEncoder().encode(s);
}

/** Signed, purpose-scoped link token — no unsubscribe record or extra table needed. */
export async function signUnsubscribeToken(email: string): Promise<string> {
  return new SignJWT({ email: email.toLowerCase(), purpose: PURPOSE })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("365d")
    .sign(getSecret());
}

export async function verifyUnsubscribeToken(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (payload.purpose !== PURPOSE || typeof payload.email !== "string") return null;
    return payload.email.toLowerCase();
  } catch {
    return null;
  }
}
