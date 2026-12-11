import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
  const items = locals.db.prepare(`SELECT * FROM gallery_items ORDER BY captured_date DESC, id DESC`).all();
  return json({ items });
};
