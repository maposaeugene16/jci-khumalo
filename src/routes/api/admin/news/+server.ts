import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isBoardOrAdmin, slugify } from '$lib/server/auth';

export const GET: RequestHandler = async ({ locals }) => {
  if (!locals.user) return json({ error: 'Authentication required.' }, { status: 401 });
  if (!isBoardOrAdmin(locals.user)) return json({ error: 'Forbidden.' }, { status: 403 });

  const posts = locals.db.prepare('SELECT * FROM news_posts ORDER BY published_date DESC, id DESC').all();
  return json({ posts });
};

export const POST: RequestHandler = async ({ request, locals }) => {
  if (!locals.user) return json({ error: 'Authentication required.' }, { status: 401 });
  if (!isBoardOrAdmin(locals.user)) return json({ error: 'Forbidden.' }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  const title = String(body?.title ?? '').trim();
  const category = String(body?.category ?? 'Chapter News').trim();
  const publishedDate = String(body?.published_date ?? new Date().toISOString().slice(0, 10)).trim();
  const authorName = String(
    body?.author_name ?? `${locals.user.first_name} ${locals.user.last_name}`
  ).trim();
  const excerpt = String(body?.excerpt ?? '').trim();
  const content = String(body?.content ?? excerpt).trim();
  const imageUrl = String(body?.image_url ?? '/images/hero-leadership.jpg').trim();

  if (!title || !excerpt) {
    return json({ error: 'Headline and excerpt are required.' }, { status: 400 });
  }

  const slug = `${slugify(title)}-${Date.now().toString().slice(-4)}`;
  const info = locals.db
    .prepare(
      `INSERT INTO news_posts (slug, title, category, published_date, author_name, excerpt, content, image_url, featured, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 'published')`
    )
    .run(slug, title, category, publishedDate, authorName, excerpt, content, imageUrl);

  const created = locals.db.prepare('SELECT * FROM news_posts WHERE id = ?').get(Number(info.lastInsertRowid));
  return json({ post: created }, { status: 201 });
};
