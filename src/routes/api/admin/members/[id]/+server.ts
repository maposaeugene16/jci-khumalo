import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import type { DbUser } from '$lib/server/db';
import { isBoardOrAdmin, sanitizeUser } from '$lib/server/auth';

export const PATCH: RequestHandler = async ({ params, request, locals }) => {
  if (!locals.user) return json({ error: 'Authentication required.' }, { status: 401 });
  if (!isBoardOrAdmin(locals.user)) return json({ error: 'Forbidden.' }, { status: 403 });

  const id = Number(params.id);
  const existing = locals.db.prepare('SELECT * FROM users WHERE id = ?').get(id) as DbUser | undefined;
  if (!existing) return json({ error: 'Member not found.' }, { status: 404 });

  const body = await request.json().catch(() => ({}));
  const role = body?.role ?? existing.role;
  const boardTitle = body?.board_title !== undefined ? body.board_title : existing.board_title;
  const membershipStatus = body?.membership_status ?? existing.membership_status;

  locals.db
    .prepare('UPDATE users SET role = ?, board_title = ?, membership_status = ? WHERE id = ?')
    .run(role, boardTitle || null, membershipStatus, id);

  const updated = locals.db.prepare('SELECT * FROM users WHERE id = ?').get(id) as unknown as DbUser;
  return json({ member: sanitizeUser(updated) });
};
