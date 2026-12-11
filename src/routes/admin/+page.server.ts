import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { isBoardOrAdmin } from '$lib/server/auth';
import type {
  ChapterEvent,
  ChapterProject,
  ContactSubmission,
  GalleryItem,
  NewsPost,
  TrainingRecord,
  UserProfile,
} from '$lib/types';

export const load: PageServerLoad = async ({ locals }) => {
  if (!locals.user) {
    throw redirect(302, '/login');
  }
  if (!isBoardOrAdmin(locals.user)) {
    throw redirect(302, '/dashboard');
  }

  const events = locals.db
    .prepare(
      `SELECT e.*, (SELECT COUNT(*) FROM event_registrations r WHERE r.event_id = e.id AND r.attendance_status != 'cancelled') as registration_count
       FROM events e ORDER BY e.event_date DESC, e.id DESC`
    )
    .all() as unknown as ChapterEvent[];

  const projects = locals.db
    .prepare(
      `SELECT p.*, (SELECT COUNT(*) FROM project_participants pp WHERE pp.project_id = p.id) as team_count
       FROM projects p ORDER BY p.id ASC`
    )
    .all() as unknown as ChapterProject[];

  const posts = locals.db
    .prepare('SELECT * FROM news_posts ORDER BY published_date DESC, id DESC')
    .all() as unknown as NewsPost[];

  const members = locals.db
    .prepare(
      `SELECT id, member_code, first_name, last_name, email, phone, role, board_title, membership_status, occupation, organization, opportunity_area, joined_year
       FROM users ORDER BY id ASC`
    )
    .all() as unknown as UserProfile[];

  const trainings = locals.db
    .prepare(
      `SELECT t.*, u.first_name, u.last_name, u.member_code
       FROM training_records t JOIN users u ON u.id = t.user_id ORDER BY t.completed_date DESC, t.id DESC`
    )
    .all() as unknown as TrainingRecord[];

  const gallery = locals.db
    .prepare('SELECT * FROM gallery_items ORDER BY captured_date DESC, id DESC')
    .all() as unknown as GalleryItem[];

  const contacts = locals.db
    .prepare('SELECT * FROM contact_submissions ORDER BY created_at DESC, id DESC')
    .all() as unknown as ContactSubmission[];

  const subscribers = locals.db
    .prepare('SELECT * FROM newsletter_subscribers ORDER BY created_at DESC, id DESC')
    .all() as unknown as Array<{ id: number; email: string; created_at: string }>;

  return {
    user: locals.user,
    events,
    projects,
    posts,
    members,
    trainings,
    gallery,
    contacts,
    subscribers,
  };
};
