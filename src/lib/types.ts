export type ExperienceEntry = {
  role: string;
  org: string;
  location: string;
  start: string;
  end: string;
  logo?: string;
  bullets: string[];
};

export type ProjectLink = {
  label: string;
  url: string;
};

export type Project = {
  slug: string;
  name: string;
  tagline: string;
  stack: string[];
  bullets: string[];
  links: ProjectLink[];
  caseStudy: boolean;
  image?: string;
};

export type SkillGroup = {
  category: string;
  items: string[];
};
