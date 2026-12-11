import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isBoardOrAdmin } from '$lib/server/auth';

export const PATCH: RequestHandler = async ({ params, request, locals }) => {
  if (!locals.user) return json({ error: 'Authentication required.' }, { status: 401 });
  if (!isBoardOrAdmin(locals.user)) return json({ error: 'Forbidden.' }, { status: 403 });

  const id = Number(params.id);
  const existing = locals.db.prepare('SELECT * FROM projects WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) return json({ error: 'Project not found.' }, { status: 404 });

  const body = await request.json().catch(() => ({}));
  locals.db
    .prepare(
      `UPDATE projects SET title = ?, category_label = ?, opportunity_area = ?, lead_name = ?, status = ?, impact_metric = ?, summary = ?, description = ? WHERE id = ?`
    )
    .run(
      body?.title ?? existing.title,
      body?.category_label ?? existing.category_label,
      body?.opportunity_area ?? existing.opportunity_area,
      body?.lead_name ?? existing.lead_name,
      body?.status ?? existing.status,
      body?.impact_metric ?? existing.impact_metric,
      body?.summary ?? existing.summary,
      body?.description ?? existing.description,
      id
    );
  const updated = locals.db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
  return json({ project: updated });
};

export const DELETE: RequestHandler = async ({ params, locals }) => {
  if (!locals.user) return json({ error: 'Authentication required.' }, { status: 401 });
  if (!isBoardOrAdmin(locals.user)) return json({ error: 'Forbidden.' }, { status: 403 });

  locals.db.prepare('DELETE FROM projects WHERE id = ?').run(Number(params.id));
  return json({ message: 'Project deleted.' });
};
