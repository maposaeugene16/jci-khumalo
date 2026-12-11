import type { Handle } from '@sveltejs/kit';
import { getDb } from '$lib/server/db';
import { getUserFromCookies } from '$lib/server/auth';

export const handle: Handle = async ({ event, resolve }) => {
  const db = getDb();
  event.locals.db = db;
  event.locals.user = getUserFromCookies(db, event.cookies);
  return resolve(event);
};
