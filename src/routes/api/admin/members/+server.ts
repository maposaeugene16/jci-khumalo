import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isBoardOrAdmin } from '$lib/server/auth';

export const GET: RequestHandler = async ({ locals }) => {
  if (!locals.user) return json({ error: 'Authentication required.' }, { status: 401 });
  if (!isBoardOrAdmin(locals.user)) return json({ error: 'Forbidden.' }, { status: 403 });

  const members = locals.db
    .prepare(
      `SELECT id, member_code, first_name, last_name, email, phone, role, board_title, membership_status, occupation, organization, opportunity_area, joined_year, created_at
       FROM users ORDER BY id ASC`
    )
    .all();
  const trainings = locals.db
    .prepare(
      `SELECT t.*, u.first_name, u.last_name, u.member_code
       FROM training_records t JOIN users u ON u.id = t.user_id ORDER BY t.completed_date DESC, t.id DESC`
    )
    .all();
  return json({ members, trainings });
};
