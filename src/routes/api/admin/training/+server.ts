import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isBoardOrAdmin } from '$lib/server/auth';

export const POST: RequestHandler = async ({ request, locals }) => {
  if (!locals.user) return json({ error: 'Authentication required.' }, { status: 401 });
  if (!isBoardOrAdmin(locals.user)) return json({ error: 'Forbidden.' }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  const userId = Number(body?.user_id);
  const courseName = String(body?.course_name ?? '').trim();
  const track = String(body?.track ?? 'Leadership Development').trim();
  const hours = Number(body?.hours ?? 3);
  const completedDate = String(body?.completed_date ?? new Date().toISOString().slice(0, 10)).trim();
  const facilitator = String(body?.facilitator ?? 'JCI Khumalo').trim();

  if (!userId || !courseName) {
    return json({ error: 'Member and course name are required.' }, { status: 400 });
  }

  const info = locals.db
    .prepare(
      `INSERT INTO training_records (user_id, course_name, track, hours, completed_date, facilitator, status)
       VALUES (?, ?, ?, ?, ?, ?, 'verified')`
    )
    .run(userId, courseName, track, hours, completedDate, facilitator);

  const record = locals.db
    .prepare('SELECT * FROM training_records WHERE id = ?')
    .get(Number(info.lastInsertRowid));
  return json({ record }, { status: 201 });
};
