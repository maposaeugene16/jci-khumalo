import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
  const posts = locals.db
    .prepare(`SELECT * FROM news_posts WHERE status = 'published' ORDER BY published_date DESC, id DESC`)
    .all();
  return json({ posts });
};
