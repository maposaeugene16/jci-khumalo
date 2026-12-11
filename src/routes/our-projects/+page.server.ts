import type { PageServerLoad } from './$types';
import type { ChapterProject } from '$lib/types';

export const load: PageServerLoad = async ({ locals }) => {
  const rows = locals.db
    .prepare(
      `SELECT p.*, (SELECT COUNT(*) FROM project_participants pp WHERE pp.project_id = p.id) as team_count
       FROM projects p ORDER BY p.featured DESC, p.id ASC`
    )
    .all() as Array<Record<string, unknown>>;

  let joinedIds = new Set<number>();
  if (locals.user) {
    const joined = locals.db
      .prepare('SELECT project_id FROM project_participants WHERE user_id = ?')
      .all(locals.user.id) as Array<{ project_id: number }>;
    joinedIds = new Set(joined.map((j) => j.project_id));
  }

  return {
    projects: rows.map((p) => ({
      ...p,
      is_member: joinedIds.has(Number(p.id)),
    })) as unknown as ChapterProject[],
  };
};
