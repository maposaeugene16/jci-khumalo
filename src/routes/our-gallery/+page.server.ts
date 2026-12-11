import type { PageServerLoad } from './$types';
import type { GalleryItem } from '$lib/types';

export const load: PageServerLoad = async ({ locals }) => {
  const items = locals.db
    .prepare(`SELECT * FROM gallery_items ORDER BY captured_date DESC, id DESC`)
    .all() as unknown as GalleryItem[];
  return { items };
};
