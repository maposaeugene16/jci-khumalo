import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isValidEmail } from '$lib/server/auth';

export const POST: RequestHandler = async ({ request, locals }) => {
  const body = await request.json().catch(() => ({}));
  const fullName = String(body?.full_name ?? '').trim();
  const email = String(body?.email ?? '').trim().toLowerCase();
  const subject = String(body?.subject ?? '').trim();
  const inquiryType = String(body?.inquiry_type ?? 'Membership').trim();
  const message = String(body?.message ?? '').trim();

  if (!fullName || !isValidEmail(email) || !subject || !message) {
    return json(
      { error: 'All fields (full name, valid email, subject, and message) are required.' },
      { status: 400 }
    );
  }

  const info = locals.db
    .prepare(
      `INSERT INTO contact_submissions (full_name, email, subject, inquiry_type, message) VALUES (?, ?, ?, ?, ?)`
    )
    .run(fullName, email, subject, inquiryType, message);

  return json(
    {
      id: Number(info.lastInsertRowid),
      message: 'Thank you for reaching out to JCI Khumalo. Our chapter officers will respond shortly.',
    },
    { status: 201 }
  );
};
