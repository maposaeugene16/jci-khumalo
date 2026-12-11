import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isBoardOrAdmin, slugify } from '$lib/server/auth';

export const GET: RequestHandler = async ({ locals }) => {
  if (!locals.user) return json({ error: 'Authentication required.' }, { status: 401 });
  if (!isBoardOrAdmin(locals.user)) return json({ error: 'Forbidden.' }, { status: 403 });

  const events = locals.db
    .prepare(
      `SELECT e.*, (SELECT COUNT(*) FROM event_registrations r WHERE r.event_id = e.id AND r.attendance_status != 'cancelled') as registration_count
       FROM events e ORDER BY e.event_date DESC, e.id DESC`
    )
    .all();
  return json({ events });
};

export const POST: RequestHandler = async ({ request, locals }) => {
  if (!locals.user) return json({ error: 'Authentication required.' }, { status: 401 });
  if (!isBoardOrAdmin(locals.user)) return json({ error: 'Forbidden.' }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  const title = String(body?.title ?? '').trim();
  const eventDate = String(body?.event_date ?? '2026-09-15').trim();
  const monthLabel = String(body?.month_label ?? 'September 2026').trim();
  const startTime = String(body?.start_time ?? '17:30 CAT').trim();
  const venue = String(body?.venue ?? 'Bulawayo Chapter Hall').trim();
  const category = String(body?.category ?? 'Upcoming').trim();
  const opportunityArea = String(body?.opportunity_area ?? 'Leadership Development').trim();
  const capacity = Number(body?.capacity ?? 60);
  const summary = String(body?.summary ?? '').trim();
  const description = String(body?.description ?? summary).trim();
  const imageUrl = String(body?.image_url ?? '/images/hero-leadership.jpg').trim();

  if (!title || !summary) {
    return json({ error: 'Event title and summary are required.' }, { status: 400 });
  }

  const slug = `${slugify(title)}-${Date.now().toString().slice(-4)}`;
  const info = locals.db
    .prepare(
      `INSERT INTO events (slug, title, month_label, event_date, start_time, venue, category, opportunity_area, capacity, summary, description, image_url, featured, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'published')`
    )
    .run(slug, title, monthLabel, eventDate, startTime, venue, category, opportunityArea, capacity, summary, description, imageUrl);

  const created = locals.db.prepare('SELECT * FROM events WHERE id = ?').get(Number(info.lastInsertRowid));
  return json({ event: created }, { status: 201 });
};
