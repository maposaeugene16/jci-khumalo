import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isBoardOrAdmin, slugify } from '$lib/server/auth';

export const POST: RequestHandler = async ({ request, locals }) => {
  if (!locals.user) return json({ error: 'Authentication required.' }, { status: 401 });
  if (!isBoardOrAdmin(locals.user)) return json({ error: 'Forbidden.' }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  const title = String(body?.title ?? '').trim();
  const categoryLabel = String(body?.category_label ?? 'Community Action').trim();
  const opportunityArea = String(body?.opportunity_area ?? 'Community Impact').trim();
  const leadName = String(body?.lead_name ?? 'JCI Khumalo Team').trim();
  const impactMetric = String(body?.impact_metric ?? '2026 Initiative').trim();
  const summary = String(body?.summary ?? '').trim();
  const description = String(body?.description ?? summary).trim();
  const imageUrl = String(body?.image_url ?? '/images/project-community.jpg').trim();

  if (!title || !summary) {
    return json({ error: 'Project title and summary are required.' }, { status: 400 });
  }

  const slug = `${slugify(title)}-${Date.now().toString().slice(-4)}`;
  const info = locals.db
    .prepare(
      `INSERT INTO projects (slug, title, category_label, opportunity_area, lead_name, status, impact_metric, summary, description, image_url, featured)
       VALUES (?, ?, ?, ?, ?, 'active', ?, ?, ?, ?, 1)`
    )
    .run(slug, title, categoryLabel, opportunityArea, leadName, impactMetric, summary, description, imageUrl);

  const created = locals.db.prepare('SELECT * FROM projects WHERE id = ?').get(Number(info.lastInsertRowid));
  return json({ project: created }, { status: 201 });
};
