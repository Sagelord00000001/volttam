'use server';

import { db } from '@/db';
import { adminUsers } from '@/db/schema';
import { signToken, verifyPassword } from '@/lib/auth';
import { checkRateLimit, clientIp } from '@/lib/rateLimit';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { eq } from 'drizzle-orm';

const MAX_ATTEMPTS = 10;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

// Compared against when the email is unknown, so a missing user costs the same
// bcrypt work as a real one (avoids user enumeration via response timing).
const DUMMY_HASH = '$2b$12$/qagFq./8IHuk7M.MhJA2eAYVL2M34pTX2F5tvcIzcWzhOsQ1fNTq';

export async function loginAction(_prevState: unknown, formData: FormData) {
  const email = (formData.get('email') as string)?.toLowerCase().trim();
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Email and password are required.' };
  }

  // Throttle by IP so the account lockout isn't the only brute-force defence.
  const ip = clientIp(await headers());
  const rl = await checkRateLimit(`login:${ip}`, 10, LOCKOUT_MS);
  if (!rl.allowed) {
    return { error: 'Too many attempts. Please try again later.' };
  }

  const rows = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
  const user = rows[0];

  if (!user) {
    // Constant-time response to avoid user-enumeration
    await verifyPassword(password, DUMMY_HASH);
    return { error: 'Invalid email or password.' };
  }

  // Account lockout check
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    const minutesLeft = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60_000);
    return { error: `Too many failed attempts. Try again in ${minutesLeft} minute(s).` };
  }

  const passwordOk = await verifyPassword(password, user.passwordHash);

  if (!passwordOk) {
    const newAttempts = (user.failedAttempts ?? 0) + 1;
    const shouldLock = newAttempts >= MAX_ATTEMPTS;
    await db.update(adminUsers)
      .set({
        failedAttempts: newAttempts,
        lockedUntil: shouldLock ? new Date(Date.now() + LOCKOUT_MS) : null,
      })
      .where(eq(adminUsers.id, user.id));

    if (shouldLock) {
      return { error: 'Too many failed attempts. Account locked for 15 minutes.' };
    }
    return { error: 'Invalid email or password.' };
  }

  // Successful login — reset lockout state
  await db.update(adminUsers)
    .set({ failedAttempts: 0, lockedUntil: null })
    .where(eq(adminUsers.id, user.id));

  const token = await signToken({ userId: user.id, email: user.email });
  const cookieStore = await cookies();
  cookieStore.set('admin_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  });

  redirect('/admin');
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete('admin_token');
  redirect('/admin/login');
}
