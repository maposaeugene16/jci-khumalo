import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { verifyPassword, type DbUser } from '$lib/server/db';
import { sanitizeUser, setSessionCookie } from '$lib/server/auth';

export const POST: RequestHandler = async ({ request, cookies, locals }) => {
  const body = await request.json().catch(() => ({}));
  const email = String(body?.email ?? '').trim().toLowerCase();
  const password = String(body?.password ?? '');

  if (!email || !password) {
    return json({ error: 'Email and password are required.' }, { status: 400 });
  }

  const user = locals.db.prepare('SELECT * FROM users WHERE email = ?').get(email) as DbUser | undefined;
  if (!user || !verifyPassword(password, user.password_hash)) {
    return json({ error: 'Invalid email address or password.' }, { status: 401 });
  }

  setSessionCookie(cookies, user.id);
  return json({ user: sanitizeUser(user) });
};
