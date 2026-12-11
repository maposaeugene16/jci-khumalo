import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { hashPassword, type DbUser } from '$lib/server/db';
import { isValidEmail, sanitizeUser, setSessionCookie } from '$lib/server/auth';

export const POST: RequestHandler = async ({ request, cookies, locals }) => {
  const body = await request.json().catch(() => ({}));
  const firstName = String(body?.first_name ?? '').trim();
  const lastName = String(body?.last_name ?? '').trim();
  const email = String(body?.email ?? '').trim().toLowerCase();
  const phone = String(body?.phone ?? '').trim();
  const password = String(body?.password ?? '');
  const occupation = String(body?.occupation ?? '').trim();
  const organization = String(body?.organization ?? '').trim();
  const opportunityArea = String(body?.opportunity_area ?? 'Leadership Development').trim();

  if (!firstName || !lastName || !isValidEmail(email) || password.length < 8) {
    return json(
      { error: 'Please provide your name, a valid email, and a password of at least 8 characters.' },
      { status: 400 }
    );
  }

  const existing = locals.db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return json({ error: 'An account with this email address already exists.' }, { status: 409 });
  }

  const count = (locals.db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c + 1;
  const memberCode = `JCI-KHM-2026-${String(count).padStart(3, '0')}`;
  const info = locals.db
    .prepare(
      `INSERT INTO users (member_code, first_name, last_name, email, phone, password_hash, role, membership_status, occupation, organization, opportunity_area, joined_year)
       VALUES (?, ?, ?, ?, ?, ?, 'member', 'active', ?, ?, ?, 2026)`
    )
    .run(
      memberCode,
      firstName,
      lastName,
      email,
      phone,
      hashPassword(password),
      occupation || 'Young Active Citizen',
      organization || 'Bulawayo Community',
      opportunityArea
    );

  const created = locals.db
    .prepare('SELECT * FROM users WHERE id = ?')
    .get(Number(info.lastInsertRowid)) as unknown as DbUser;

  setSessionCookie(cookies, created.id);
  return json({ user: sanitizeUser(created) }, { status: 201 });
};
