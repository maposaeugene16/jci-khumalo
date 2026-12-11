import crypto from 'node:crypto';
import type { Cookies } from '@sveltejs/kit';
import type { DatabaseSync } from 'node:sqlite';
import type { DbUser } from './db';

export const SESSION_COOKIE = 'jci_khumalo_session';
const SESSION_SECRET = process.env.SESSION_SECRET || 'jci-khumalo-local-dev-secret-2026';

export interface PublicUser {
  id: number;
  member_code: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  role: 'member' | 'board' | 'admin';
  board_title: string | null;
  membership_status: 'active' | 'pending' | 'senator' | 'alumni';
  occupation: string;
  organization: string;
  opportunity_area: string;
  bio: string;
  joined_year: number;
  created_at: string;
}

export function sanitizeUser(user: DbUser): PublicUser {
  const { password_hash: _ignored, ...rest } = user;
  return rest;
}

export function signSessionToken(userId: number): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): number | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      uid: number;
      exp: number;
    };
    if (typeof parsed.uid !== 'number' || parsed.exp < Date.now()) return null;
    return parsed.uid;
  } catch {
    return null;
  }
}

export function setSessionCookie(cookies: Cookies, userId: number): void {
  cookies.set(SESSION_COOKIE, signSessionToken(userId), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60,
  });
}

export function clearSessionCookie(cookies: Cookies): void {
  cookies.delete(SESSION_COOKIE, { path: '/' });
}

export function getUserFromCookies(db: DatabaseSync, cookies: Cookies): PublicUser | null {
  const token = cookies.get(SESSION_COOKIE);
  const uid = verifySessionToken(token);
  if (!uid) return null;
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(uid) as DbUser | undefined;
  return row ? sanitizeUser(row) : null;
}

export function isBoardOrAdmin(user: PublicUser | null | undefined): boolean {
  return Boolean(user && (user.role === 'admin' || user.role === 'board'));
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
