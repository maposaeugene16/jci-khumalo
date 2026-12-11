import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ params, request, locals }) => {
  if (!locals.user) {
    return json({ error: 'Please sign in to join a project team.' }, { status: 401 });
  }
  const projectId = Number(params.id);
  const project = locals.db.prepare('SELECT id, title FROM projects WHERE id = ?').get(projectId) as
    | { id: number; title: string }
    | undefined;
  if (!project) {
    return json({ error: 'Project not found.' }, { status: 404 });
  }
  const body = await request.json().catch(() => ({}));
  const roleLabel = String(body?.role_label ?? 'Project Volunteer').trim() || 'Project Volunteer';
  locals.db
    .prepare(`INSERT OR IGNORE INTO project_participants (project_id, user_id, role_label) VALUES (?, ?, ?)`)
    .run(projectId, locals.user.id, roleLabel);

  return json({ message: `Joined ${project.title}.` }, { status: 201 });
};

export const DELETE: RequestHandler = async ({ params, locals }) => {
  if (!locals.user) {
    return json({ error: 'Authentication required.' }, { status: 401 });
  }
  const projectId = Number(params.id);
  locals.db
    .prepare('DELETE FROM project_participants WHERE project_id = ? AND user_id = ?')
    .run(projectId, locals.user.id);
  return json({ message: 'Left project team.' });
};
