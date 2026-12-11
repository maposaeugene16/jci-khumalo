import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isValidEmail } from '$lib/server/auth';

export const POST: RequestHandler = async ({ params, request, locals }) => {
  const eventId = Number(params.id);
  const event = locals.db.prepare('SELECT id, capacity, title FROM events WHERE id = ?').get(eventId) as
    | { id: number; capacity: number; title: string }
    | undefined;
  if (!event) {
    return json({ error: 'Event not found.' }, { status: 404 });
  }

  const body = await request.json().catch(() => ({}));
  const name = locals.user
    ? `${locals.user.first_name} ${locals.user.last_name}`
    : String(body?.attendee_name ?? '').trim();
  const email = locals.user
    ? locals.user.email
    : String(body?.attendee_email ?? '').trim().toLowerCase();
  const phone = locals.user ? locals.user.phone : String(body?.attendee_phone ?? '').trim();

  if (!name || !isValidEmail(email)) {
    return json({ error: 'Please provide a valid full name and email address.' }, { status: 400 });
  }

  const currentCount = (
    locals.db
      .prepare(
        `SELECT COUNT(*) as c FROM event_registrations WHERE event_id = ? AND attendance_status != 'cancelled'`
      )
      .get(eventId) as { c: number }
  ).c;

  if (currentCount >= event.capacity) {
    return json({ error: 'This event has reached full capacity.' }, { status: 409 });
  }

  const existing = locals.db
    .prepare('SELECT id, attendance_status FROM event_registrations WHERE event_id = ? AND attendee_email = ?')
    .get(eventId, email) as { id: number; attendance_status: string } | undefined;

  if (existing && existing.attendance_status !== 'cancelled') {
    return json({ error: 'You are already registered for this event.' }, { status: 409 });
  }

  if (existing) {
    locals.db
      .prepare(
        `UPDATE event_registrations SET attendance_status = 'registered', user_id = ?, attendee_name = ?, attendee_phone = ? WHERE id = ?`
      )
      .run(locals.user?.id ?? null, name, phone, existing.id);
  } else {
    locals.db
      .prepare(
        `INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, attendee_phone)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(eventId, locals.user?.id ?? null, name, email, phone);
  }

  return json({ message: `Registered for ${event.title}.` }, { status: 201 });
};

export const DELETE: RequestHandler = async ({ params, locals }) => {
  if (!locals.user) {
    return json({ error: 'Authentication required.' }, { status: 401 });
  }
  const eventId = Number(params.id);
  const result = locals.db
    .prepare(
      `UPDATE event_registrations SET attendance_status = 'cancelled'
       WHERE event_id = ? AND (user_id = ? OR attendee_email = ?)`
    )
    .run(eventId, locals.user.id, locals.user.email);
  if (result.changes === 0) {
    return json({ error: 'Registration not found.' }, { status: 404 });
  }
  return json({ message: 'Registration cancelled.' });
};
