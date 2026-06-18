import type { Education, ProfileRecord, WorkExperience } from "@/types/profile";

const emptyEducation: Education = {
  highestDegree: "",
  fieldOfStudy: "",
  institutionName: "",
  graduationYear: "",
};

export function getEmptyProfile(userId: string, email: string): ProfileRecord {
  return {
    id: userId,
    full_name: "",
    email,
    phone: "",
    location: "",
    current_title: "",
    experience_level: "",
    years_experience: null,
    skills: [],
    industries: [],
    work_experience: [],
    education: emptyEducation,
    job_titles_seeking: [],
    remote_preference: "",
    preferred_locations: [],
    salary_expectation: "",
    cover_letter_tone: "",
    linkedin_url: "",
    portfolio_url: "",
    work_authorization: "",
    resume_pdf_url: "",
    resume_pdf_key: "",
    is_complete: false,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringValue(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function numberValue(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function stringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

function normalizeWorkExperience(value: unknown): WorkExperience[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((item): WorkExperience[] => {
    if (!isRecord(item)) {
      return [];
    }

    return [
      {
        companyName: stringValue(item.companyName),
        roleTitle: stringValue(item.roleTitle),
        startDate: stringValue(item.startDate),
        endDate: stringValue(item.endDate),
        currentRole: item.currentRole === true,
        responsibilities: stringValue(item.responsibilities),
      },
    ];
  });
}

function normalizeEducation(value: unknown): Education {
  if (!isRecord(value)) {
    return emptyEducation;
  }

  return {
    highestDegree: stringValue(value.highestDegree),
    fieldOfStudy: stringValue(value.fieldOfStudy),
    institutionName: stringValue(value.institutionName),
    graduationYear: stringValue(value.graduationYear),
  };
}

export function normalizeProfileRow(row: unknown, userId: string, email: string): ProfileRecord {
  if (!isRecord(row)) {
    return getEmptyProfile(userId, email);
  }

  return {
    id: stringValue(row.id) || userId,
    full_name: stringValue(row.full_name),
    email: stringValue(row.email) || email,
    phone: stringValue(row.phone),
    location: stringValue(row.location),
    current_title: stringValue(row.current_title),
    experience_level: stringValue(row.experience_level),
    years_experience: numberValue(row.years_experience),
    skills: stringArray(row.skills),
    industries: stringArray(row.industries),
    work_experience: normalizeWorkExperience(row.work_experience),
    education: normalizeEducation(row.education),
    job_titles_seeking: stringArray(row.job_titles_seeking),
    remote_preference: stringValue(row.remote_preference),
    preferred_locations: stringArray(row.preferred_locations),
    salary_expectation: stringValue(row.salary_expectation),
    cover_letter_tone: stringValue(row.cover_letter_tone),
    linkedin_url: stringValue(row.linkedin_url),
    portfolio_url: stringValue(row.portfolio_url),
    work_authorization: stringValue(row.work_authorization),
    resume_pdf_url: stringValue(row.resume_pdf_url),
    resume_pdf_key: stringValue(row.resume_pdf_key),
    is_complete: row.is_complete === true,
  };
}

