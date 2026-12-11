import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isBoardOrAdmin } from '$lib/server/auth';

export const PATCH: RequestHandler = async ({ params, request, locals }) => {
  if (!locals.user) return json({ error: 'Authentication required.' }, { status: 401 });
  if (!isBoardOrAdmin(locals.user)) return json({ error: 'Forbidden.' }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  const status = String(body?.status ?? 'verified');
  locals.db.prepare('UPDATE training_records SET status = ? WHERE id = ?').run(status, Number(params.id));
  return json({ message: 'Training status updated.' });
};
