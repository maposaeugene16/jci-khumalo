import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  const officers = locals.db
    .prepare(
      `SELECT id, member_code, first_name, last_name, board_title, occupation, organization, opportunity_area, bio, joined_year
       FROM users WHERE board_title IS NOT NULL AND board_title != '' ORDER BY id ASC`
    )
    .all() as Array<{
      id: number;
      member_code: string;
      first_name: string;
      last_name: string;
      board_title: string;
      occupation: string;
      organization: string;
      opportunity_area: string;
      bio: string;
      joined_year: number;
    }>;

  return { officers };
};
