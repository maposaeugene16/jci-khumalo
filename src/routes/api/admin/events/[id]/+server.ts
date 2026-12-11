import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isBoardOrAdmin } from '$lib/server/auth';

export const PATCH: RequestHandler = async ({ params, request, locals }) => {
  if (!locals.user) return json({ error: 'Authentication required.' }, { status: 401 });
  if (!isBoardOrAdmin(locals.user)) return json({ error: 'Forbidden.' }, { status: 403 });

  const id = Number(params.id);
  const existing = locals.db.prepare('SELECT * FROM events WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) return json({ error: 'Event not found.' }, { status: 404 });

  const body = await request.json().catch(() => ({}));
  locals.db
    .prepare(
      `UPDATE events SET title = ?, month_label = ?, event_date = ?, start_time = ?, venue = ?, category = ?, opportunity_area = ?, capacity = ?, summary = ?, description = ?, status = ? WHERE id = ?`
    )
    .run(
      body?.title ?? existing.title,
      body?.month_label ?? existing.month_label,
      body?.event_date ?? existing.event_date,
      body?.start_time ?? existing.start_time,
      body?.venue ?? existing.venue,
      body?.category ?? existing.category,
      body?.opportunity_area ?? existing.opportunity_area,
      Number(body?.capacity ?? existing.capacity),
      body?.summary ?? existing.summary,
      body?.description ?? existing.description,
      body?.status ?? existing.status,
      id
    );
  const updated = locals.db.prepare('SELECT * FROM events WHERE id = ?').get(id);
  return json({ event: updated });
};

export const DELETE: RequestHandler = async ({ params, locals }) => {
  if (!locals.user) return json({ error: 'Authentication required.' }, { status: 401 });
  if (!isBoardOrAdmin(locals.user)) return json({ error: 'Forbidden.' }, { status: 403 });

  locals.db.prepare('DELETE FROM events WHERE id = ?').run(Number(params.id));
  return json({ message: 'Event deleted.' });
};
