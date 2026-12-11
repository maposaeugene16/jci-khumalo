import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isBoardOrAdmin } from '$lib/server/auth';

export const GET: RequestHandler = async ({ params, locals }) => {
  if (!locals.user) return json({ error: 'Authentication required.' }, { status: 401 });
  if (!isBoardOrAdmin(locals.user)) return json({ error: 'Forbidden.' }, { status: 403 });

  const registrations = locals.db
    .prepare('SELECT * FROM event_registrations WHERE event_id = ? ORDER BY created_at DESC')
    .all(Number(params.id));
  return json({ registrations });
};
