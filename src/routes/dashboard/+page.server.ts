import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  if (!locals.user) {
    throw redirect(302, '/login');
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
    .all(uid, email) as Array<{
      registration_id: number;
      attendance_status: string;
      event_id: number;
      title: string;
      month_label: string;
      event_date: string;
      start_time: string;
      venue: string;
      category: string;
    }>;

  const projects = locals.db
    .prepare(
      `SELECT p.id, p.title, p.category_label, p.opportunity_area, p.status, p.impact_metric, pp.role_label
       FROM project_participants pp
       JOIN projects p ON p.id = pp.project_id
       WHERE pp.user_id = ?`
    )
    .all(uid) as Array<{
      id: number;
      title: string;
      category_label: string;
      opportunity_area: string;
      status: string;
      impact_metric: string;
      role_label: string;
    }>;

  const trainings = locals.db
    .prepare(`SELECT * FROM training_records WHERE user_id = ? ORDER BY completed_date DESC, id DESC`)
    .all(uid) as Array<{
      id: number;
      course_name: string;
      track: string;
      hours: number;
      completed_date: string;
      facilitator: string;
      status: string;
    }>;

  const directory = locals.db
    .prepare(
      `SELECT id, member_code, first_name, last_name, role, board_title, membership_status, occupation, organization, opportunity_area, joined_year
       FROM users WHERE membership_status IN ('active', 'senator') ORDER BY board_title IS NULL, first_name ASC`
    )
    .all() as Array<{
      id: number;
      member_code: string;
      first_name: string;
      last_name: string;
      role: string;
      board_title: string | null;
      membership_status: string;
      occupation: string;
      organization: string;
      opportunity_area: string;
      joined_year: number;
    }>;

  return {
    user: locals.user,
    registrations,
    projects,
    trainings,
    directory,
  };
};
