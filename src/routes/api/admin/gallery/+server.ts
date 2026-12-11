import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isBoardOrAdmin } from '$lib/server/auth';

export const POST: RequestHandler = async ({ request, locals }) => {
  if (!locals.user) return json({ error: 'Authentication required.' }, { status: 401 });
  if (!isBoardOrAdmin(locals.user)) return json({ error: 'Forbidden.' }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  const title = String(body?.title ?? '').trim();
  const category = String(body?.category ?? 'Leadership').trim();
  const caption = String(body?.caption ?? '').trim();
  const capturedDate = String(body?.captured_date ?? new Date().toISOString().slice(0, 10)).trim();
  const imageUrl = String(body?.image_url ?? '/images/hero-leadership.jpg').trim();

  if (!title || !caption) {
    return json({ error: 'Title and caption are required.' }, { status: 400 });
  }

  const info = locals.db
    .prepare(
      `INSERT INTO gallery_items (title, category, caption, captured_date, image_url) VALUES (?, ?, ?, ?, ?)`
    )
    .run(title, category, caption, capturedDate, imageUrl);
  const item = locals.db
    .prepare('SELECT * FROM gallery_items WHERE id = ?')
    .get(Number(info.lastInsertRowid));
  return json({ item }, { status: 201 });
};
