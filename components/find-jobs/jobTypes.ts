export type JobListItem = {
  id: string;
  company: string;
  role: string;
  matchScore: number;
  salary: string | null;
  location: string;
  jobType: string;
  applyUrl: string;
  aboutRole: string;
  matchReason: string;
  matchedSkills: string[];
  missingSkills: string[];
  status: JobStatus;
  source: "Search" | "URL";
  dateFound: string;
};

export type JobStatus = "discovered" | "accepted";

export type MatchFilter = "all" | "high" | "low";

export type SortOption = "match" | "newest" | "oldest";

export type JobsPaginationMeta = {
  currentPage: number;
  pageSize: number;
  totalResults: number;
  totalPages: number;
};
