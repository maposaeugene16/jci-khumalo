import type { PageServerLoad } from './$types';
import type { ChapterProject } from '$lib/types';

export const load: PageServerLoad = async ({ locals }) => {
  const projects = locals.db
    .prepare(`SELECT * FROM projects ORDER BY featured DESC, id ASC`)
    .all() as unknown as ChapterProject[];
  return { projects };
};
