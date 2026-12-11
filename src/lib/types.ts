export interface UserProfile {
  id: number;
  member_code: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  role: 'member' | 'board' | 'admin';
  board_title: string | null;
  membership_status: 'active' | 'pending' | 'senator' | 'alumni';
  occupation: string;
  organization: string;
  opportunity_area: string;
  bio: string;
  joined_year: number;
  created_at?: string;
}

export interface ChapterEvent {
  id: number;
  slug: string;
  title: string;
  month_label: string;
  event_date: string;
  start_time: string;
  venue: string;
  category: 'Training' | 'Upcoming' | 'Networking' | 'Community' | 'Governance';
  opportunity_area: string;
  capacity: number;
  summary: string;
  description: string;
  image_url: string;
  featured: number;
  status: 'published' | 'draft' | 'completed';
  registration_count?: number;
  is_registered?: boolean;
}

export interface ChapterProject {
  id: number;
  slug: string;
  title: string;
  category_label: string;
  opportunity_area: string;
  lead_name: string;
  status: 'active' | 'planning' | 'completed';
  impact_metric: string;
  summary: string;
  description: string;
  image_url: string;
  featured: number;
  team_count?: number;
  is_member?: boolean;
}

export interface NewsPost {
  id: number;
  slug: string;
  title: string;
  category: 'Chapter News' | 'Partnerships' | 'Leadership' | 'Member Spotlight';
  published_date: string;
  author_name: string;
  excerpt: string;
  content: string;
  image_url: string;
  featured: number;
  status: 'published' | 'draft';
}

export interface GalleryItem {
  id: number;
  title: string;
  category: string;
  caption: string;
  captured_date: string;
  image_url: string;
}

export interface TrainingRecord {
  id: number;
  user_id: number;
  course_name: string;
  track: string;
  hours: number;
  completed_date: string;
  facilitator: string;
  status: 'verified' | 'in_progress' | 'requested';
  first_name?: string;
  last_name?: string;
  member_code?: string;
}

export interface ContactSubmission {
  id: number;
  full_name: string;
  email: string;
  subject: string;
  inquiry_type: string;
  message: string;
  status: 'new' | 'in_review' | 'resolved';
  admin_notes: string;
  created_at: string;
}
