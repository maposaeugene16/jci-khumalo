import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
  if (!locals.user) {
    return json({ error: 'Authentication required.' }, { status: 401 });
  }
  const uid = locals.user.id;
  const email = locals.user.email;

  const registrations = locals.db
    .prepare(
      `SELECT r.id as registration_id, r.attendance_status, r.created_at as registered_at,
              e.id as event_id, e.title, e.month_label, e.event_date, e.start_time, e.venue, e.category
       FROM event_registrations r
       JOIN events e ON e.id = r.event_id
       WHERE (r.user_id = ? OR r.attendee_email = ?) AND r.attendance_status != 'cancelled'
       ORDER BY e.event_date ASC`
    )
    .all(uid, email);

  const projects = locals.db
    .prepare(
      `SELECT p.id, p.title, p.category_label, p.opportunity_area, p.status, p.impact_metric, pp.role_label
       FROM project_participants pp
       JOIN projects p ON p.id = pp.project_id
       WHERE pp.user_id = ?`
    )
    .all(uid);

  const trainings = locals.db
    .prepare(`SELECT * FROM training_records WHERE user_id = ? ORDER BY completed_date DESC, id DESC`)
    .all(uid);

  const directory = locals.db
    .prepare(
      `SELECT id, member_code, first_name, last_name, role, board_title, membership_status, occupation, organization, opportunity_area, joined_year
       FROM users WHERE membership_status IN ('active', 'senator') ORDER BY board_title IS NULL, first_name ASC`
    )
    .all();

  return json({
    user: locals.user,
    registrations,
    projects,
    trainings,
    directory,
  });
};
