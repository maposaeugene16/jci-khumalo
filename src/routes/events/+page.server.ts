import type { PageServerLoad } from './$types';
import type { ChapterEvent } from '$lib/types';

export const load: PageServerLoad = async ({ locals }) => {
  const rows = locals.db
    .prepare(
      `SELECT e.*,
        (SELECT COUNT(*) FROM event_registrations r WHERE r.event_id = e.id AND r.attendance_status != 'cancelled') as registration_count
       FROM events e WHERE e.status != 'draft'
       ORDER BY e.event_date DESC, e.id DESC`
    )
    .all() as Array<Record<string, unknown>>;

  let userRegIds = new Set<number>();
  if (locals.user) {
    const regs = locals.db
      .prepare(
        `SELECT event_id FROM event_registrations WHERE (user_id = ? OR attendee_email = ?) AND attendance_status != 'cancelled'`
      )
      .all(locals.user.id, locals.user.email) as Array<{ event_id: number }>;
    userRegIds = new Set(regs.map((r) => r.event_id));
  }

  return {
    events: rows.map((e) => ({
      ...e,
      is_registered: userRegIds.has(Number(e.id)),
    })) as unknown as ChapterEvent[],
  };
};
