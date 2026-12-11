import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, locals }) => {
  if (!locals.user) {
    return json({ error: 'Authentication required.' }, { status: 401 });
  }
  const body = await request.json().catch(() => ({}));
  const courseName = String(body?.course_name ?? '').trim();
  const track = String(body?.track ?? 'Leadership Development').trim();
  const hours = Number(body?.hours ?? 2);
  const completedDate = String(body?.completed_date ?? new Date().toISOString().slice(0, 10)).trim();
  const facilitator = String(body?.facilitator ?? 'JCI Khumalo Training Team').trim();

  if (!courseName) {
    return json({ error: 'Course name is required.' }, { status: 400 });
  }

  const info = locals.db
    .prepare(
      `INSERT INTO training_records (user_id, course_name, track, hours, completed_date, facilitator, status)
       VALUES (?, ?, ?, ?, ?, ?, 'requested')`
    )
    .run(locals.user.id, courseName, track, Number.isFinite(hours) ? hours : 2, completedDate, facilitator);

  const record = locals.db
    .prepare('SELECT * FROM training_records WHERE id = ?')
    .get(Number(info.lastInsertRowid));
  return json({ record }, { status: 201 });
};
