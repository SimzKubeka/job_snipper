export type WorkExperience = {
  companyName: string;
  roleTitle: string;
  startDate: string;
  endDate: string;
  currentRole: boolean;
  responsibilities: string;
};

export type Education = {
  highestDegree: string;
  fieldOfStudy: string;
  institutionName: string;
  graduationYear: string;
};

export type ProfileRecord = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  location: string;
  current_title: string;
  experience_level: string;
  years_experience: number | null;
  skills: string[];
  industries: string[];
  work_experience: WorkExperience[];
  education: Education;
  job_titles_seeking: string[];
  remote_preference: string;
  preferred_locations: string[];
  salary_expectation: string;
  cover_letter_tone: string;
  linkedin_url: string;
  portfolio_url: string;
  work_authorization: string;
  resume_pdf_url: string;
  resume_pdf_key: string;
  is_complete: boolean;
};

export type CompletionSummary = {
  percentage: number;
  missingFields: string[];
  isComplete: boolean;
};

export type ProfileActionState = {
  success: boolean;
  message: string;
  fieldErrors: Record<string, string>;
};

export type SavedResume = {
  key: string;
  name: string;
  uploadedAt: string;
  url: string;
  isCurrent: boolean;
  isViewable: boolean;
};

export type ResumeActionState = {
  success: boolean;
  message: string;
  fieldErrors: Record<string, string>;
  savedResumes: SavedResume[];
};

export type ExtractedProfile = {
  full_name?: string;
  phone?: string;
  location?: string;
  current_title?: string;
  experience_level?: string;
  years_experience?: number | null;
  skills?: string[];
  industries?: string[];
  work_experience?: WorkExperience[];
  education?: Education;
  linkedin_url?: string;
  portfolio_url?: string;
};
