import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isBoardOrAdmin } from '$lib/server/auth';

export const PATCH: RequestHandler = async ({ params, request, locals }) => {
  if (!locals.user) return json({ error: 'Authentication required.' }, { status: 401 });
  if (!isBoardOrAdmin(locals.user)) return json({ error: 'Forbidden.' }, { status: 403 });

  const id = Number(params.id);
  const body = await request.json().catch(() => ({}));
  const status = String(body?.status ?? 'in_review');
  const adminNotes = String(body?.admin_notes ?? '');
  locals.db
    .prepare('UPDATE contact_submissions SET status = ?, admin_notes = ? WHERE id = ?')
    .run(status, adminNotes, id);
  const updated = locals.db.prepare('SELECT * FROM contact_submissions WHERE id = ?').get(id);
  return json({ contact: updated });
};
