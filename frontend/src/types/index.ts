export type Role = "USER" | "EMPLOYER" | "ADMIN";

export type Company = {
  id: string;
  name: string;
  description: string;
  logoUrl?: string;
  city?: string;
  website?: string;
  size?: string;
};

export type Internship = {
  isPaid: boolean;
  durationMonths?: number;
  schedule?: string;
  mentorSupport?: boolean;
};

export type Vacancy = {
  id: string;
  title: string;
  description: string;
  salaryFrom?: number;
  salaryTo?: number;
  city?: string;
  employmentType: string;
  experienceLevel?: string;
  skills: string[];
  isRemote: boolean;
  status?: string;
  company: Company;
  internship?: Internship | null;
  createdAt?: string;
  _count?: {
    applications: number;
    favorites: number;
  };
};

export type Resume = {
  id: string;
  title: string;
  fileUrl: string;
  summary?: string;
  isPrimary: boolean;
};

export type Application = {
  id: string;
  status: string;
  coverLetter?: string;
  createdAt: string;
  vacancy: Vacancy;
  resume?: Resume;
};

export type User = {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  headline?: string;
  bio?: string;
  country?: string;
  city?: string;
  avatarUrl?: string;
  phoneCountryCode?: string;
  phone?: string;
  skills: string[];
  theme?: "light" | "dark";
  resumes?: Resume[];
  favorites?: { vacancy: Vacancy }[];
  applications?: Application[];
  companies?: Company[];
};

export type ChatMessage = {
  id: string;
  content: string;
  createdAt: string;
  readAt?: string | null;
  sender: User;
  recipient: User;
};

export type ChatContact = {
  user: User;
  latestMessage: ChatMessage | null;
  unreadCount: number;
};
