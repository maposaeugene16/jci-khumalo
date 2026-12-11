import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export interface DbUser {
  id: number;
  member_code: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  password_hash: string;
  role: 'member' | 'board' | 'admin';
  board_title: string | null;
  membership_status: 'active' | 'pending' | 'senator' | 'alumni';
  occupation: string;
  organization: string;
  opportunity_area: string;
  bio: string;
  joined_year: number;
  created_at: string;
}

const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DEFAULT_DB_PATH = IS_SERVERLESS
  ? '/tmp/jci-khumalo.db'
  : path.resolve(process.cwd(), 'data', 'jci-khumalo.db');

let sharedDb: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (!sharedDb) {
    sharedDb = createDatabase(DEFAULT_DB_PATH);
  }
  return sharedDb;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, original] = stored.split(':');
  if (!salt || !original) return false;
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(original, 'hex'));
}

export function createDatabase(dbPath: string = DEFAULT_DB_PATH): DatabaseSync {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');
  initSchema(db);
  seedIfEmpty(db);
  return db;
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      member_code TEXT NOT NULL UNIQUE,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'board', 'admin')),
      board_title TEXT,
      membership_status TEXT NOT NULL DEFAULT 'active' CHECK (membership_status IN ('active', 'pending', 'senator', 'alumni')),
      occupation TEXT NOT NULL DEFAULT '',
      organization TEXT NOT NULL DEFAULT '',
      opportunity_area TEXT NOT NULL DEFAULT 'Leadership Development',
      bio TEXT NOT NULL DEFAULT '',
      joined_year INTEGER NOT NULL DEFAULT 2026,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      month_label TEXT NOT NULL,
      event_date TEXT NOT NULL,
      start_time TEXT NOT NULL DEFAULT '17:30 CAT',
      venue TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('Training', 'Upcoming', 'Networking', 'Community', 'Governance')),
      opportunity_area TEXT NOT NULL,
      capacity INTEGER NOT NULL DEFAULT 60,
      summary TEXT NOT NULL,
      description TEXT NOT NULL,
      image_url TEXT NOT NULL,
      featured INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft', 'completed')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS event_registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      attendee_name TEXT NOT NULL,
      attendee_email TEXT NOT NULL,
      attendee_phone TEXT NOT NULL DEFAULT '',
      attendance_status TEXT NOT NULL DEFAULT 'registered' CHECK (attendance_status IN ('registered', 'attended', 'cancelled')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(event_id, attendee_email)
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      category_label TEXT NOT NULL,
      opportunity_area TEXT NOT NULL,
      lead_name TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'planning', 'completed')),
      impact_metric TEXT NOT NULL,
      summary TEXT NOT NULL,
      description TEXT NOT NULL,
      image_url TEXT NOT NULL,
      featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS project_participants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role_label TEXT NOT NULL DEFAULT 'Project Volunteer',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(project_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS news_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('Chapter News', 'Partnerships', 'Leadership', 'Member Spotlight')),
      published_date TEXT NOT NULL,
      author_name TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      content TEXT NOT NULL,
      image_url TEXT NOT NULL,
      featured INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS gallery_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      caption TEXT NOT NULL,
      captured_date TEXT NOT NULL,
      image_url TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS training_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course_name TEXT NOT NULL,
      track TEXT NOT NULL,
      hours REAL NOT NULL DEFAULT 2,
      completed_date TEXT NOT NULL,
      facilitator TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'verified' CHECK (status IN ('verified', 'in_progress', 'requested')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contact_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      inquiry_type TEXT NOT NULL DEFAULT 'Membership',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_review', 'resolved')),
      admin_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function seedIfEmpty(db: DatabaseSync): void {
  const userCount = (db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c;
  if (userCount > 0) return;

  const insertUser = db.prepare(`
    INSERT INTO users (member_code, first_name, last_name, email, phone, password_hash, role, board_title, membership_status, occupation, organization, opportunity_area, bio, joined_year)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const adminPass = hashPassword('KhumaloAdmin2026!');
  const memberPass = hashPassword('KhumaloMember2026!');

  insertUser.run(
    'JCI-KHM-2026-001',
    'Nhlangulo',
    'Khumalo',
    'president@jcikhumalo.org.zw',
    '+263 77 240 1101',
    adminPass,
    'admin',
    '2026 Local President',
    'active',
    'Civil & Structural Engineer',
    'Matabeleland Civic Works',
    'Leadership Development',
    'Serving as Local President of JCI Khumalo in Bulawayo, championing ethical leadership, civic innovation, and cross-sector youth enterprise.',
    2021
  );

  insertUser.run(
    'JCI-KHM-2026-002',
    'Thandiwe',
    'Ncube',
    'vpbusiness@jcikhumalo.org.zw',
    '+263 77 318 4420',
    adminPass,
    'board',
    'Business Vice President',
    'active',
    'Founder & SME Strategist',
    'Byo Venture Studio',
    'Business & Entrepreneurship',
    'Leading JCI Biz, CYE Bulawayo, and entrepreneurship pitch clinics for emerging founders across Matabeleland.',
    2022
  );

  insertUser.run(
    'JCI-KHM-2026-003',
    'Bhekumuzi',
    'Tshuma',
    'vpcommunity@jcikhumalo.org.zw',
    '+263 71 509 8832',
    adminPass,
    'board',
    'Community Vice President',
    'active',
    'Public Health Coordinator',
    'Bulawayo Community Care Trust',
    'Community Impact',
    'Coordinating Ukuvuleka Mental Health Indabas, Khumalo Literacy Revitalization, and SDG community action grants.',
    2022
  );

  insertUser.run(
    'JCI-KHM-2026-004',
    'Chido',
    'Katsvanga',
    'vpindividual@jcikhumalo.org.zw',
    '+263 77 842 1904',
    adminPass,
    'board',
    'Individual Vice President',
    'active',
    'Corporate Communications Lead',
    'Ncube & Partners Advisory',
    'Leadership Development',
    'Overseeing JCI Discover, JCI Explore, Parliamentary Procedure training, and Speak Like a Champ Bulawayo.',
    2023
  );

  insertUser.run(
    'JCI-KHM-2026-005',
    'Sibusiso',
    'Moyo',
    'vpmembership@jcikhumalo.org.zw',
    '+263 77 912 3305',
    adminPass,
    'board',
    'Membership Vice President',
    'active',
    'Software Product Manager',
    'Khumalo Digital Labs',
    'International Cooperation',
    'Welcoming young active citizens into JCI Khumalo, coordinating induction nights, twinning exchanges, and member retention.',
    2023
  );

  insertUser.run(
    'JCI-KHM-2026-006',
    'Rumbidzai',
    'Mlalazi',
    'member@jcikhumalo.org.zw',
    '+263 78 441 7721',
    memberPass,
    'member',
    null,
    'active',
    'Renewable Energy Analyst',
    'SolarGrid Zimbabwe',
    'Community Impact',
    'Passionate about sustainable energy access, youth public speaking mentorship, and community library initiatives in Bulawayo.',
    2025
  );

  insertUser.run(
    'JCI-KHM-2026-007',
    'Tinashe',
    'Mpofu',
    'tinashe.mpofu@example.zw',
    '+263 77 665 0198',
    memberPass,
    'member',
    null,
    'pending',
    'Agri-Tech Entrepreneur',
    'Umzingwane Fresh Hub',
    'Business & Entrepreneurship',
    'Prospective 2026 JCI Khumalo member building cold-chain logistics for smallholder farmers around Bulawayo.',
    2026
  );

  const insertEvent = db.prepare(`
    INSERT INTO events (slug, title, month_label, event_date, start_time, venue, category, opportunity_area, capacity, summary, description, image_url, featured, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const eventsData = [
    ['2026-opening-night', '2026 Opening Night & Theme Launch', 'January 2026', '2026-01-24', '18:00 CAT', 'Sterling Hotel, Khumalo, Bulawayo', 'Upcoming', 'Leadership Development', 80, 'Launching the 2026 JCI theme Lead. Connect. Evolve. with chapter members, senators, and Bulawayo partners.', 'Our annual chapter opening night brings together JCI Khumalo active members, incoming board officers, and prospective young leaders to align on our 2026 Plan of Action and four areas of opportunity.', '/images/hero-leadership.jpg', 1, 'completed'],
    ['2026-jci-discover', '2026 JCI Discover Workshop', 'February 2026', '2026-02-14', '09:00 CAT', 'Bulawayo Civic Centre Innovation Hall', 'Training', 'Leadership Development', 50, 'Official JCI Discover training helping new and aspiring members unlock JCI heritage, creed, and active citizenship.', 'Facilitated by certified JCI trainers, JCI Discover equips participants with the tools to identify community needs and build sustainable projects using the JCI Action Framework.', '/images/project-entrepreneurship.jpg', 1, 'completed'],
    ['ukuvuleka-wellness-indaba', 'Ukuvuleka Mental Health & Wellness Indaba', 'March 2026', '2026-03-21', '14:00 CAT', 'Holiday Inn Bulawayo', 'Community', 'Community Impact', 90, 'Candid dialogues breaking stigma around mental health, resilience, and community support systems in Bulawayo.', 'Part of JCI Khumalo Community Impact, Ukuvuleka convenes psychologists, community leaders, and young professionals for open, stigma-free mental wellness conversations and peer support toolkits.', '/images/project-wellness.jpg', 1, 'completed'],
    ['parliamentary-procedure-training', 'Parliamentary Procedure & Governance Training', 'April 2026', '2026-04-18', '10:00 CAT', 'National Gallery in Bulawayo Courtyard', 'Training', 'Leadership Development', 45, 'Hands-on mastery of Robert’s Rules, structured debate, and formal chapter meeting governance.', 'Designed for committee chairs and emerging officers, this interactive seminar builds confidence in chairing general assemblies, drafting motions, and running effective board meetings.', '/images/hero-leadership.jpg', 0, 'published'],
    ['youth-connect-enterprise-dinner', 'Youth Connect & Enterprise Dinner', 'May 2026', '2026-05-16', '18:30 CAT', 'Nesbitt Castle, Bulawayo', 'Networking', 'Business & Entrepreneurship', 70, 'An executive networking dinner connecting Bulawayo young founders, investors, and Creative Young Entrepreneur (CYE) nominees.', 'Featuring live founder spotlights, investor Q&A panels, and structured table networking focused on scaling resilient SMEs across Matabeleland and regional SADC markets.', '/images/project-entrepreneurship.jpg', 1, 'published'],
    ['blueprint-mentor-mentee-training', 'The Blueprint: Mentor–Mentee Relations', 'June 2026', '2026-06-13', '09:30 CAT', 'NUST Technopark Seminar Room, Bulawayo', 'Training', 'Leadership Development', 55, 'A structured member development session pairing seasoned JCI Senators and alumni with new 2026 inductees.', 'Participants establish clear 6-month leadership goals, project shadowing milestones, and personal accountability charters.', '/images/project-community.jpg', 0, 'published'],
    ['jci-biz-cye-pitch-clinic', 'JCI Biz & CYE Pitch Clinic', 'July 2026', '2026-07-11', '14:00 CAT', 'Eveline Entrepreneurship Hub, Bulawayo', 'Networking', 'Business & Entrepreneurship', 60, 'Practical pitch refinement, unit economics coaching, and regional showcase preparation for young entrepreneurs.', 'Entrepreneurs receive 1-on-1 feedback from finance, legal, and product mentors ahead of the JCI Zimbabwe Creative Young Entrepreneur finals.', '/images/project-entrepreneurship.jpg', 0, 'published'],
    ['africa-middle-east-prep-summit', 'International Cooperation & Area A Exchange Night', 'August 2026', '2026-08-22', '17:30 CAT', 'Khumalo Chapter Lounge, Bulawayo', 'Upcoming', 'International Cooperation', 65, 'Connecting JCI Khumalo members with twinning chapters across Africa & the Middle East ahead of global conferences.', 'Explore international twinning programs, cross-border project collaborations, and JCI World Congress delegate readiness.', '/images/project-podcast.jpg', 0, 'published'],
  ];

  for (const e of eventsData) {
    insertEvent.run(...e);
  }

  const insertProject = db.prepare(`
    INSERT INTO projects (slug, title, category_label, opportunity_area, lead_name, status, impact_metric, summary, description, image_url, featured)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const projectsData = [
    ['khumalo-community-library', 'Khumalo Community Library & Literacy Drive', 'Education and Access', 'Community Impact', 'Bhekumuzi Tshuma', 'active', '1,400+ books & 320 learners reached', 'Revitalizing neighborhood learning spaces in Bulawayo with curated books, reading clubs, and youth public speaking visits.', 'In partnership with local schools and community libraries across Bulawayo, JCI Khumalo volunteers renovate reading corners, host weekly literacy mentorship sessions, and equip learners with confidence and study materials.', '/images/project-community.jpg', 1],
    ['speak-like-a-champ-bulawayo', 'Speak Like a Champ Bulawayo', 'Youth Confidence', 'Leadership Development', 'Chido Katsvanga', 'active', '180+ youth trained across 9 schools', 'A practical public speaking and debate bootcamp helping high school and university youth organize ideas and speak with courage.', 'Delivered over interactive weekend cohorts, Speak Like a Champ builds vocal presence, structured argumentation, and stage readiness through peer coaching and showcase finals.', '/images/hero-leadership.jpg', 1],
    ['ukuvuleka-mental-health-indaba', 'Ukuvuleka Mental Health & Wellness Indaba', 'Community Wellness', 'Community Impact', 'Nhlangulo Khumalo', 'active', '650+ attendees across 4 roundtables', 'Community-wide dialogues and psychological support navigation breaking stigma around men’s and youth mental health.', 'Rooted in the isiNdebele word Ukuvuleka (opening up), this flagship Bulawayo initiative partners with counselors and civic leaders to create safe spaces, practical referral pathways, and workplace wellness awareness.', '/images/project-wellness.jpg', 1],
    ['the-becoming-podcast', 'The Becoming Podcast (Khumalo Voices)', 'Stories and Learning', 'Leadership Development', 'Sibusiso Moyo', 'active', '24 episodes · 4,800+ local listeners', 'A media platform amplifying Bulawayo changemakers, engineering leaders, SME founders, and chapter stories between meetings.', 'Recorded locally in Bulawayo, The Becoming Podcast documents candid lessons on leadership, resilience, civic duty, and building sustainable ventures in Zimbabwe.', '/images/project-podcast.jpg', 1],
    ['jci-biz-cye-accelerator', 'JCI Biz & Youth Connect Accelerator', 'Enterprise Growth', 'Business & Entrepreneurship', 'Thandiwe Ncube', 'active', '45 young founders mentored in 2026', 'Business growth roundtables, founder dinners, and Creative Young Entrepreneur (CYE) readiness clinics for emerging builders.', 'Providing Bulawayo startups and young professionals with financial literacy clinics, market linkages, and peer accountability circles aligned to JCI’s Business & Entrepreneurship pillar.', '/images/project-entrepreneurship.jpg', 1],
  ];

  for (const p of projectsData) {
    insertProject.run(...p);
  }

  const insertNews = db.prepare(`
    INSERT INTO news_posts (slug, title, category, published_date, author_name, excerpt, content, image_url, featured, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const newsData = [
    ['jci-khumalo-sdg-community-action-grant', 'JCI Khumalo Secures Community Action Support for Youth Literacy', 'Chapter News', '2026-04-02', 'Nhlangulo Khumalo', 'Our chapter’s Khumalo Community Library & Literacy Drive earned regional recognition for measurable SDG 4 educational impact in Bulawayo.', 'JCI Khumalo has expanded its neighborhood literacy footprint across Bulawayo following new community partner commitments. Over the first quarter of 2026, members contributed 260 volunteer hours cataloging books, running weekend reading circles, and coaching primary school learners in storytelling and public speaking.', '/images/project-community.jpg', 1, 'published'],
    ['youth-connect-bulawayo-partnership', 'JCI Khumalo Launches Bulawayo SME & Innovation Hub Partnership', 'Partnerships', '2026-03-19', 'Thandiwe Ncube', 'Connecting university innovators and young entrepreneurs in Bulawayo with mentorship, workspace access, and pitch clinics.', 'Through a strategic local partnership with Bulawayo innovation hubs and alumni entrepreneurs, JCI Khumalo is hosting monthly JCI Biz clinics tailored to early-stage founders navigating branding, compliance, and regional trade.', '/images/project-entrepreneurship.jpg', 1, 'published'],
    ['jci-zimbabwe-area-a-delegation', 'JCI Khumalo Delegation Prepares for Africa & the Middle East Conference', 'Leadership', '2026-03-08', 'Sibusiso Moyo', 'Eight active members will represent Bulawayo in international leadership training, twinning exchanges, and project showcases.', 'Representing JCI Zimbabwe on the Area A stage, the JCI Khumalo delegation is preparing policy briefs, project impact reports, and twinning proposals with chapters in Gaborone, Lusaka, and Nairobi.', '/images/hero-leadership.jpg', 1, 'published'],
    ['ukuvuleka-indaba-recap', 'Ukuvuleka Wellness Indaba Draws 140+ Participants in Khumalo', 'Chapter News', '2026-02-28', 'Bhekumuzi Tshuma', 'Civic leaders, clinicians, and young professionals gathered for a landmark Bulawayo dialogue on mental resilience.', 'The March Ukuvuleka Indaba sparked candid conversations on workplace stress, financial anxiety, and supportive peer networks, concluding with a free community resource directory distributed across local universities.', '/images/project-wellness.jpg', 0, 'published'],
    ['newly-inducted-2026-members', 'Welcome to Our Newly Inducted 2026 JCI Khumalo Members', 'Member Spotlight', '2026-02-10', 'Chido Katsvanga', 'Meet the engineers, educators, and founders who completed JCI Discover and took the JCI Creed pledge.', 'Ten emerging Bulawayo leaders officially joined JCI Khumalo after completing Orientation and JCI Discover. Each inductee has already joined a project committee across our four areas of opportunity.', '/images/project-podcast.jpg', 0, 'published'],
  ];

  for (const n of newsData) {
    insertNews.run(...n);
  }

  const insertGallery = db.prepare(`
    INSERT INTO gallery_items (title, category, caption, captured_date, image_url)
    VALUES (?, ?, ?, ?, ?)
  `);

  const galleryData = [
    ['2026 Board & Members Strategy Session', 'Leadership', 'JCI Khumalo officers and members collaborating on the 2026 Plan of Action in Bulawayo.', '2026-01-24', '/images/hero-leadership.jpg'],
    ['Khumalo Community Library Reading Day', 'Community Impact', 'Members mentoring young readers during the weekend literacy outreach.', '2026-02-15', '/images/project-community.jpg'],
    ['JCI Biz Founder Pitch Night', 'Entrepreneurship', 'Young Bulawayo founders pitching sustainable enterprises to mentors and peers.', '2026-03-04', '/images/project-entrepreneurship.jpg'],
    ['Ukuvuleka Wellness Dialogue Circle', 'Community Impact', 'Open community roundtable addressing mental wellness and resilience.', '2026-03-21', '/images/project-wellness.jpg'],
    ['The Becoming Podcast Recording', 'Media & Storytelling', 'Recording Season 2 leadership interviews with local innovators.', '2026-03-29', '/images/project-podcast.jpg'],
    ['JCI Discover Cohort Graduation', 'Training', 'Graduates celebrating completion of the JCI Discover leadership curriculum.', '2026-02-14', '/images/hero-leadership.jpg'],
  ];

  for (const g of galleryData) {
    insertGallery.run(...g);
  }

  const insertReg = db.prepare(`
    INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, attendee_phone, attendance_status)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertReg.run(4, 6, 'Rumbidzai Mlalazi', 'member@jcikhumalo.org.zw', '+263 78 441 7721', 'registered');
  insertReg.run(5, 6, 'Rumbidzai Mlalazi', 'member@jcikhumalo.org.zw', '+263 78 441 7721', 'registered');
  insertReg.run(5, 2, 'Thandiwe Ncube', 'vpbusiness@jcikhumalo.org.zw', '+263 77 318 4420', 'registered');
  insertReg.run(1, 1, 'Nhlangulo Khumalo', 'president@jcikhumalo.org.zw', '+263 77 240 1101', 'attended');
  insertReg.run(2, 6, 'Rumbidzai Mlalazi', 'member@jcikhumalo.org.zw', '+263 78 441 7721', 'attended');

  const insertProjPart = db.prepare(`
    INSERT INTO project_participants (project_id, user_id, role_label)
    VALUES (?, ?, ?)
  `);
  insertProjPart.run(1, 6, 'Literacy Volunteer');
  insertProjPart.run(2, 6, 'Mentor & Timekeeper');
  insertProjPart.run(5, 2, 'Lead Coordinator');

  const insertTraining = db.prepare(`
    INSERT INTO training_records (user_id, course_name, track, hours, completed_date, facilitator, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertTraining.run(6, 'JCI Discover', 'Individual Development', 4.0, '2026-02-14', 'Chido Katsvanga', 'verified');
  insertTraining.run(6, 'JCI Impact & Active Citizen Framework', 'Community Impact', 3.5, '2026-03-07', 'Nhlangulo Khumalo', 'verified');
  insertTraining.run(6, 'Parliamentary Procedure Essentials', 'Governance', 2.5, '2026-04-18', 'Chido Katsvanga', 'in_progress');
  insertTraining.run(1, 'JCI Presenter & Facilitator Certification', 'Leadership Development', 8.0, '2024-09-12', 'JCI Zimbabwe National Academy', 'verified');
  insertTraining.run(2, 'JCI Explore: Leadership & Strategy', 'Business & Entrepreneurship', 4.0, '2025-05-19', 'JCI Africa & Middle East', 'verified');

  const insertContact = db.prepare(`
    INSERT INTO contact_submissions (full_name, email, subject, inquiry_type, message, status, admin_notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertContact.run(
    'Nomsa Sibanda',
    'nomsa.sibanda@bulawayotech.co.zw',
    'Corporate Sponsorship for Speak Like a Champ',
    'Partnerships',
    'Hello JCI Khumalo team, our engineering firm would love to sponsor debate kits and trophies for the upcoming Speak Like a Champ Bulawayo cohort.',
    'new',
    ''
  );
  insertContact.run(
    'Kudakwashe Dube',
    'kuda.dube@example.zw',
    'Joining JCI Khumalo 2026 Intake',
    'Membership',
    'I am a 27-year-old pharmacist based in Khumalo, Bulawayo and would like to attend the next orientation session.',
    'in_review',
    'Invited to May Youth Connect & June Orientation.'
  );

  db.prepare('INSERT INTO newsletter_subscribers (email) VALUES (?)').run('community@bulawayohub.org.zw');
  db.prepare('INSERT INTO newsletter_subscribers (email) VALUES (?)').run('alumni@jcikhumalo.org.zw');
}
