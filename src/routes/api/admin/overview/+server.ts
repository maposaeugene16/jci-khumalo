import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isBoardOrAdmin } from '$lib/server/auth';

export const GET: RequestHandler = async ({ locals }) => {
  if (!locals.user) return json({ error: 'Authentication required.' }, { status: 401 });
  if (!isBoardOrAdmin(locals.user)) {
    return json({ error: 'Back office access is restricted to chapter board officers and admins.' }, { status: 403 });
  }

  const activeMembers = (
    locals.db.prepare(`SELECT COUNT(*) as c FROM users WHERE membership_status IN ('active', 'senator')`).get() as {
      c: number;
    }
  ).c;
  const pendingMembers = (
    locals.db.prepare(`SELECT COUNT(*) as c FROM users WHERE membership_status = 'pending'`).get() as { c: number }
  ).c;
  const totalEvents = (locals.db.prepare(`SELECT COUNT(*) as c FROM events`).get() as { c: number }).c;
  const totalRegistrations = (
    locals.db
      .prepare(`SELECT COUNT(*) as c FROM event_registrations WHERE attendance_status != 'cancelled'`)
      .get() as { c: number }
  ).c;
  const activeProjects = (
    locals.db.prepare(`SELECT COUNT(*) as c FROM projects WHERE status = 'active'`).get() as { c: number }
  ).c;
  const verifiedTrainingHours = (
    locals.db
      .prepare(`SELECT COALESCE(SUM(hours), 0) as total FROM training_records WHERE status = 'verified'`)
      .get() as { total: number }
  ).total;
  const unreadContacts = (
    locals.db.prepare(`SELECT COUNT(*) as c FROM contact_submissions WHERE status = 'new'`).get() as { c: number }
  ).c;
  const subscribersCount = (
    locals.db.prepare(`SELECT COUNT(*) as c FROM newsletter_subscribers`).get() as { c: number }
  ).c;
  const publishedNews = (
    locals.db.prepare(`SELECT COUNT(*) as c FROM news_posts WHERE status = 'published'`).get() as { c: number }
  ).c;

  return json({
    metrics: {
      activeMembers,
      pendingMembers,
      totalEvents,
      totalRegistrations,
      activeProjects,
      verifiedTrainingHours,
      unreadContacts,
      subscribersCount,
      publishedNews,
    },
    spiPillars: [
      { code: 'Standard 1 (20%)', label: 'Chapter Organization Assessment', score: 92, target: 'Board & Governance' },
      { code: 'Standard 2 (10%)', label: 'Annual Membership Payment', score: 88, target: `${activeMembers} Active Roster` },
      { code: 'Standard 3 (15%)', label: 'Local Organization Growth', score: Math.min(100, activeMembers * 14), target: `${activeMembers} Active` },
      { code: 'Standard 4 (15%)', label: 'Membership Feedback Surveys', score: 80, target: `${subscribersCount} Subscribers` },
      { code: 'Standard 5 (15%)', label: 'International Programs (TOYP, CYE, RISE)', score: Math.min(100, activeProjects * 18), target: `${activeProjects} Programs` },
      { code: 'Standard 6 (10%)', label: '2026 Plan of Action Implementation', score: Math.min(100, Math.round(verifiedTrainingHours * 4)), target: `${verifiedTrainingHours} Training Hrs` },
      { code: 'Standard 7 (15%)', label: 'JCI Awards Participation', score: 85, target: `${publishedNews} Chapter Stories` },
    ],
  });
};
