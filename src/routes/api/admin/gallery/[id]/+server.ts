import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isBoardOrAdmin } from '$lib/server/auth';

export const DELETE: RequestHandler = async ({ params, locals }) => {
  if (!locals.user) return json({ error: 'Authentication required.' }, { status: 401 });
  if (!isBoardOrAdmin(locals.user)) return json({ error: 'Forbidden.' }, { status: 403 });

  locals.db.prepare('DELETE FROM gallery_items WHERE id = ?').run(Number(params.id));
  return json({ message: 'Gallery item removed.' });
};
