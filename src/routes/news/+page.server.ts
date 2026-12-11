import type { PageServerLoad } from './$types';
import type { NewsPost } from '$lib/types';

export const load: PageServerLoad = async ({ locals }) => {
  const posts = locals.db
    .prepare(`SELECT * FROM news_posts WHERE status = 'published' ORDER BY published_date DESC, id DESC`)
    .all() as unknown as NewsPost[];
  return { posts };
};
