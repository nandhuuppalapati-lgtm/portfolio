export interface ContactLink {
  label: string;
  url: string;
  icon: string;
}

export interface Profile {
  name: string;
  short_name: string;
  role: string;
  tagline: string;
  phone: string;
  email: string;
  location: string;
  availability: string;
  summary: string;
  links: ContactLink[];
}

export interface SkillCategory {
  id: string;
  title: string;
  accent: string;
  items: string[];
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  current: boolean;
  highlights: string[];
  stack: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  technologies: string[];
  highlights: string[];
  architecture_nodes: string[];
  metrics: Record<string, string>;
}

export interface PublicationItem {
  title: string;
  role: string;
  journal: string;
  issn: string;
  highlights: string[];
  keywords: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  score_label: string;
  score_value: string;
}

export interface PortfolioData {
  profile: Profile;
  skills: SkillCategory[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  publication: PublicationItem;
  education: EducationItem[];
  generated_at: string;
}

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactResponse {
  id: string;
  status: string;
  received_at: string;
  echo_name: string;
}

export interface StoredContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  received_at: string;
  read: boolean;
}

export interface ProfileUpdatePayload {
  role: string;
  availability: string;
  tagline: string;
  summary: string;
  email: string;
  phone: string;
}

export interface ProjectCreatePayload {
  title: string;
  subtitle: string;
  technologies: string[];
  highlights: string[];
  architecture_nodes: string[];
}
