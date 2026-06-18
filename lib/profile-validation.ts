import type { Education, ProfileRecord, WorkExperience } from "@/types/profile";

export type ProfileSection = "personal" | "professional" | "work" | "education" | "preferences";

type ValidationProfile = Pick<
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

function getEducationErrors(education: Education): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!hasText(education.highestDegree)) {
    errors.highestDegree = "Select your highest degree.";
  }

  if (!hasText(education.fieldOfStudy)) {
    errors.fieldOfStudy = "Enter your field of study.";
  }

  if (!hasText(education.institutionName)) {
    errors.institutionName = "Enter your institution name.";
  }

  if (!hasText(education.graduationYear)) {
    errors.graduationYear = "Enter your graduation year.";
  }

  return errors;
}

export function getProfileValidationErrors(profile: ValidationProfile): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!hasText(profile.full_name)) {
    errors.fullName = "Enter your full name.";
  }

  if (!hasText(profile.email)) {
    errors.email = "Your account email is required.";
  }

  if (!hasText(profile.phone)) {
    errors.phone = "Enter your phone number.";
  }

  if (!hasText(profile.location)) {
    errors.location = "Enter your location.";
  }

  if (!hasText(profile.current_title)) {
    errors.currentTitle = "Enter your current or recent job title.";
  }

  if (!hasText(profile.experience_level)) {
    errors.experienceLevel = "Select your experience level.";
  }

  if (profile.years_experience === null || profile.years_experience < 0) {
    errors.yearsExperience = "Enter your years of experience.";
  }

  if (profile.skills.length === 0) {
    errors.skills = "Add at least one skill.";
  }

  if (!hasValidWorkExperience(profile.work_experience)) {
    errors.workExperience = "Add at least one role with company, title, and responsibilities.";
  }

  Object.assign(errors, getEducationErrors(profile.education));

  if (profile.job_titles_seeking.length === 0) {
    errors.jobTitlesSeeking = "Add at least one target role.";
  }

  if (!hasText(profile.remote_preference)) {
    errors.remotePreference = "Select your remote preference.";
  }

  if (!hasText(profile.cover_letter_tone)) {
    errors.coverLetterTone = "Select your cover letter tone.";
  }

  if (!hasText(profile.work_authorization)) {
    errors.workAuthorization = "Select your work authorization.";
  }

  return errors;
}

function hasWorkDraft(workExperience: WorkExperience[]): boolean {
  return workExperience.some((role) =>
    [
      role.companyName,
      role.roleTitle,
      role.startDate,
      role.endDate,
      role.responsibilities,
    ].some(hasText),
  );
}

export function getProfileSectionErrors(profile: ValidationProfile): Record<ProfileSection, Record<string, string>> {
  const allErrors = getProfileValidationErrors(profile);

  return {
    personal: {
      ...(allErrors.fullName ? { fullName: allErrors.fullName } : {}),
      ...(allErrors.email ? { email: allErrors.email } : {}),
      ...(allErrors.phone ? { phone: allErrors.phone } : {}),
      ...(allErrors.location ? { location: allErrors.location } : {}),
      ...(allErrors.workAuthorization ? { workAuthorization: allErrors.workAuthorization } : {}),
    },
    professional: {
      ...(allErrors.currentTitle ? { currentTitle: allErrors.currentTitle } : {}),
      ...(allErrors.experienceLevel ? { experienceLevel: allErrors.experienceLevel } : {}),
      ...(allErrors.yearsExperience ? { yearsExperience: allErrors.yearsExperience } : {}),
      ...(allErrors.skills ? { skills: allErrors.skills } : {}),
    },
    work: {
      ...(allErrors.workExperience ? { workExperience: allErrors.workExperience } : {}),
    },
    education: getEducationErrors(profile.education),
    preferences: {
      ...(allErrors.jobTitlesSeeking ? { jobTitlesSeeking: allErrors.jobTitlesSeeking } : {}),
      ...(allErrors.remotePreference ? { remotePreference: allErrors.remotePreference } : {}),
      ...(allErrors.coverLetterTone ? { coverLetterTone: allErrors.coverLetterTone } : {}),
    },
  };
}

export function getStartedProfileSections(profile: ValidationProfile): ProfileSection[] {
  const sections: ProfileSection[] = [];

  if (
    [
      profile.full_name,
      profile.phone,
      profile.location,
      profile.work_authorization,
    ].some(hasText)
  ) {
    sections.push("personal");
  }

  if (
    hasText(profile.current_title) ||
    hasText(profile.experience_level) ||
    profile.years_experience !== null ||
    profile.skills.length > 0
  ) {
    sections.push("professional");
  }

  if (hasWorkDraft(profile.work_experience)) {
    sections.push("work");
  }

  if (
    [
      profile.education.highestDegree,
      profile.education.fieldOfStudy,
      profile.education.institutionName,
      profile.education.graduationYear,
    ].some(hasText)
  ) {
    sections.push("education");
  }

  if (
    profile.job_titles_seeking.length > 0 ||
    hasText(profile.remote_preference) ||
    hasText(profile.cover_letter_tone)
  ) {
    sections.push("preferences");
  }

  return sections;
}

export function getCompleteProfileSections(profile: ValidationProfile): ProfileSection[] {
  const sectionErrors = getProfileSectionErrors(profile);
  const startedSections = getStartedProfileSections(profile);

  return startedSections.filter((section) => Object.keys(sectionErrors[section]).length === 0);
}

export function getSectionSaveValidation(profile: ValidationProfile): {
  completeSections: ProfileSection[];
  fieldErrors: Record<string, string>;
} {
  const sectionErrors = getProfileSectionErrors(profile);
  const startedSections = getStartedProfileSections(profile);
  const completeSections = getCompleteProfileSections(profile);
  const fieldErrors = startedSections.reduce<Record<string, string>>((errors, section) => {
    if (!completeSections.includes(section)) {
      return {
        ...errors,
        ...sectionErrors[section],
      };
    }

    return errors;
  }, {});

  return {
    completeSections,
    fieldErrors,
  };
}
