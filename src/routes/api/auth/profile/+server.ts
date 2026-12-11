import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import type { DbUser } from '$lib/server/db';
import { sanitizeUser } from '$lib/server/auth';

export const PATCH: RequestHandler = async ({ request, locals }) => {
  if (!locals.user) {
    return json({ error: 'Authentication required.' }, { status: 401 });
  }
  const body = await request.json().catch(() => ({}));
  const phone = String(body?.phone ?? locals.user.phone).trim();
  const occupation = String(body?.occupation ?? locals.user.occupation).trim();
  const organization = String(body?.organization ?? locals.user.organization).trim();
  const opportunityArea = String(body?.opportunity_area ?? locals.user.opportunity_area).trim();
  const bio = String(body?.bio ?? locals.user.bio).trim();

  locals.db
    .prepare(
      `UPDATE users SET phone = ?, occupation = ?, organization = ?, opportunity_area = ?, bio = ? WHERE id = ?`
    )
    .run(phone, occupation, organization, opportunityArea, bio, locals.user.id);

  const updated = locals.db.prepare('SELECT * FROM users WHERE id = ?').get(locals.user.id) as unknown as DbUser;
  return json({ user: sanitizeUser(updated) });
};
