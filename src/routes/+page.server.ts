import type { PageServerLoad } from './$types';
import type { ChapterEvent, ChapterProject, GalleryItem, NewsPost } from '$lib/types';

export const load: PageServerLoad = async ({ locals }) => {
  const events = locals.db
    .prepare(
      `SELECT e.*, (SELECT COUNT(*) FROM event_registrations r WHERE r.event_id = e.id AND r.attendance_status != 'cancelled') as registration_count
       FROM events e WHERE e.status != 'draft'
       ORDER BY e.featured DESC, e.event_date DESC LIMIT 3`
    )
    .all() as unknown as ChapterEvent[];

  const projects = locals.db
    .prepare(
      `SELECT p.*, (SELECT COUNT(*) FROM project_participants pp WHERE pp.project_id = p.id) as team_count
       FROM projects p ORDER BY p.featured DESC, p.id ASC LIMIT 4`
    )
    .all() as unknown as ChapterProject[];

  const news = locals.db
    .prepare(
      `SELECT * FROM news_posts WHERE status = 'published' ORDER BY featured DESC, published_date DESC LIMIT 3`
    )
    .all() as unknown as NewsPost[];

  const gallery = locals.db
    .prepare(`SELECT * FROM gallery_items ORDER BY captured_date DESC, id DESC LIMIT 4`)
    .all() as unknown as GalleryItem[];

  const memberCount = (
    locals.db.prepare(`SELECT COUNT(*) as c FROM users WHERE membership_status IN ('active', 'senator')`).get() as {
      c: number;
    }
  ).c;

  return {
    events,
    projects,
    news,
    gallery,
    stats: {
      countries: '100+',
      communities: '5,000+',
      areasOfOpportunity: 4,
      activeMembers: memberCount,
    },
  };
};
