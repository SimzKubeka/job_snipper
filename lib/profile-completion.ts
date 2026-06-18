import type { CompletionSummary, Education, ProfileRecord, WorkExperience } from "@/types/profile";

type CompletionProfile = Pick<
  ProfileRecord,
  | "full_name"
  | "email"
  | "phone"
  | "location"
  | "current_title"
  | "experience_level"
  | "years_experience"
  | "skills"
  | "work_experience"
  | "education"
  | "job_titles_seeking"
  | "remote_preference"
  | "cover_letter_tone"
  | "work_authorization"
>;

type CompletionCheck = {
  label: string;
  complete: boolean;
};

function hasText(value: string): boolean {
  return value.trim().length > 0;
}

function hasValidWorkExperience(workExperience: WorkExperience[]): boolean {
  return workExperience.some(
    (role) =>
      hasText(role.companyName) &&
      hasText(role.roleTitle) &&
      hasText(role.responsibilities),
  );
}

function hasValidEducation(education: Education): boolean {
  return (
    hasText(education.highestDegree) &&
    hasText(education.fieldOfStudy) &&
    hasText(education.institutionName) &&
    hasText(education.graduationYear)
  );
}

export function getProfileCompletion(profile: CompletionProfile): CompletionSummary {
  const checks: CompletionCheck[] = [
    { label: "FULL NAME", complete: hasText(profile.full_name) },
    { label: "EMAIL", complete: hasText(profile.email) },
    { label: "PHONE", complete: hasText(profile.phone) },
    { label: "LOCATION", complete: hasText(profile.location) },
    { label: "CURRENT ROLE", complete: hasText(profile.current_title) },
    { label: "EXPERIENCE LEVEL", complete: hasText(profile.experience_level) },
    { label: "YEARS EXPERIENCE", complete: profile.years_experience !== null && profile.years_experience >= 0 },
    { label: "SKILLS", complete: profile.skills.length > 0 },
    { label: "WORK EXPERIENCE", complete: hasValidWorkExperience(profile.work_experience) },
    { label: "EDUCATION", complete: hasValidEducation(profile.education) },
    { label: "TARGET ROLES", complete: profile.job_titles_seeking.length > 0 },
    { label: "REMOTE PREFERENCE", complete: hasText(profile.remote_preference) },
    { label: "COVER LETTER TONE", complete: hasText(profile.cover_letter_tone) },
    { label: "WORK AUTHORIZATION", complete: hasText(profile.work_authorization) },
  ];

  const completedCount = checks.filter((check) => check.complete).length;
  const missingFields = checks.filter((check) => !check.complete).map((check) => check.label);

  return {
    percentage: Math.round((completedCount / checks.length) * 100),
    missingFields,
    isComplete: missingFields.length === 0,
  };
}

