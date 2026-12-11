import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isBoardOrAdmin } from '$lib/server/auth';

export const GET: RequestHandler = async ({ locals }) => {
  if (!locals.user) return json({ error: 'Authentication required.' }, { status: 401 });
  if (!isBoardOrAdmin(locals.user)) return json({ error: 'Forbidden.' }, { status: 403 });

  const contacts = locals.db
    .prepare('SELECT * FROM contact_submissions ORDER BY created_at DESC, id DESC')
    .all();
  const subscribers = locals.db
    .prepare('SELECT * FROM newsletter_subscribers ORDER BY created_at DESC, id DESC')
    .all();
  return json({ contacts, subscribers });
};
