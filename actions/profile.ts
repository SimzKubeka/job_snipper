"use server";

import { revalidatePath } from "next/cache";

import { getProfileCompletion } from "@/lib/profile-completion";
import { normalizeProfileRow } from "@/lib/profile-data";
import { createInsforgeServer } from "@/lib/insforge-server";
import { capturePostHogEvent } from "@/lib/posthog-server";
import { getSectionSaveValidation, type ProfileSection } from "@/lib/profile-validation";
import { buildResumeKey, isUserResumeKey, listSavedResumes, pruneSavedResumes } from "@/lib/resume-storage";
import type {
  Education,
  ProfileActionState,
  ProfileRecord,
  ResumeActionState,
  WorkExperience,
} from "@/types/profile";

const maxResumeSize = 5 * 1024 * 1024;

function formString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function parseYearsExperience(value: string): number | null {
  if (!value) {
    return null;
  }

  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function parseJsonValue(value: string): unknown {
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function parseStringArray(formData: FormData, key: string): string[] {
  const parsed = parseJsonValue(formString(formData, key));

  if (!Array.isArray(parsed)) {
    return [];
  }

  return parsed
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function recordString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  return typeof value === "string" ? value.trim() : "";
}

function parseWorkExperience(formData: FormData): WorkExperience[] {
  const parsed = parseJsonValue(formString(formData, "work_experience"));

  if (!Array.isArray(parsed)) {
    return [];
  }

  return parsed
    .flatMap((item): WorkExperience[] => {
      if (!isRecord(item)) {
        return [];
      }

      return [
        {
          companyName: recordString(item, "companyName"),
          roleTitle: recordString(item, "roleTitle"),
          startDate: recordString(item, "startDate"),
          endDate: recordString(item, "endDate"),
          currentRole: item.currentRole === true,
          responsibilities: recordString(item, "responsibilities"),
        },
      ];
    })
    .slice(0, 3);
}

function parseEducation(formData: FormData): Education {
  const parsed = parseJsonValue(formString(formData, "education"));

  if (!isRecord(parsed)) {
    return {
      highestDegree: "",
      fieldOfStudy: "",
      institutionName: "",
      graduationYear: "",
    };
  }

  return {
    highestDegree: recordString(parsed, "highestDegree"),
    fieldOfStudy: recordString(parsed, "fieldOfStudy"),
    institutionName: recordString(parsed, "institutionName"),
    graduationYear: recordString(parsed, "graduationYear"),
  };
}

function getResumeFile(formData: FormData): File | null {
  const value = formData.get("resume");

  if (!(value instanceof File) || value.size === 0) {
    return null;
  }

  return value;
}

function isPdfFile(file: File): boolean {
  return file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
}

function buildProfileFromForm(formData: FormData, userId: string, email: string): ProfileRecord {
  const profile: ProfileRecord = {
    id: userId,
    full_name: formString(formData, "fullName"),
    email,
    phone: formString(formData, "phone"),
    location: formString(formData, "location"),
    current_title: formString(formData, "currentTitle"),
    experience_level: formString(formData, "experienceLevel"),
    years_experience: parseYearsExperience(formString(formData, "yearsExperience")),
    skills: parseStringArray(formData, "skills"),
    industries: parseStringArray(formData, "industries"),
    work_experience: parseWorkExperience(formData),
    education: parseEducation(formData),
    job_titles_seeking: parseStringArray(formData, "job_titles_seeking"),
    remote_preference: formString(formData, "remotePreference"),
    preferred_locations: parseStringArray(formData, "preferred_locations"),
    salary_expectation: formString(formData, "salaryExpectation"),
    cover_letter_tone: formString(formData, "coverLetterTone"),
    linkedin_url: formString(formData, "linkedinUrl"),
    portfolio_url: formString(formData, "portfolioUrl"),
    work_authorization: formString(formData, "workAuthorization"),
    resume_pdf_url: "",
    resume_pdf_key: "",
    is_complete: false,
  };

  const completion = getProfileCompletion(profile);

  return {
    ...profile,
    is_complete: completion.isComplete,
  };
}

function applyCompletedSection(
  payload: Record<string, unknown>,
  profile: ProfileRecord,
  section: ProfileSection,
): void {
  if (section === "personal") {
    payload.full_name = profile.full_name;
    payload.email = profile.email;
    payload.phone = profile.phone;
    payload.location = profile.location;
    payload.linkedin_url = profile.linkedin_url;
    payload.portfolio_url = profile.portfolio_url;
    payload.work_authorization = profile.work_authorization;
  }

  if (section === "professional") {
    payload.current_title = profile.current_title;
    payload.experience_level = profile.experience_level;
    payload.years_experience = profile.years_experience;
    payload.skills = profile.skills;
    payload.industries = profile.industries;
  }

  if (section === "work") {
    payload.work_experience = profile.work_experience;
  }

  if (section === "education") {
    payload.education = profile.education;
  }

  if (section === "preferences") {
    payload.job_titles_seeking = profile.job_titles_seeking;
    payload.remote_preference = profile.remote_preference;
    payload.preferred_locations = profile.preferred_locations;
    payload.salary_expectation = profile.salary_expectation;
    payload.cover_letter_tone = profile.cover_letter_tone;
  }
}

function applySectionToMergedProfile(
  existing: ProfileRecord,
  profile: ProfileRecord,
  section: ProfileSection,
): ProfileRecord {
  if (section === "personal") {
    return {
      ...existing,
      full_name: profile.full_name,
      email: profile.email,
      phone: profile.phone,
      location: profile.location,
      linkedin_url: profile.linkedin_url,
      portfolio_url: profile.portfolio_url,
      work_authorization: profile.work_authorization,
    };
  }

  if (section === "professional") {
    return {
      ...existing,
      current_title: profile.current_title,
      experience_level: profile.experience_level,
      years_experience: profile.years_experience,
      skills: profile.skills,
      industries: profile.industries,
    };
  }

  if (section === "work") {
    return {
      ...existing,
      work_experience: profile.work_experience,
    };
  }

  if (section === "education") {
    return {
      ...existing,
      education: profile.education,
    };
  }

  return {
    ...existing,
    job_titles_seeking: profile.job_titles_seeking,
    remote_preference: profile.remote_preference,
    preferred_locations: profile.preferred_locations,
    salary_expectation: profile.salary_expectation,
    cover_letter_tone: profile.cover_letter_tone,
  };
}

function getErrorMessage(error: unknown): string {
  if (isRecord(error) && typeof error.message === "string") {
    return error.message;
  }

  return "Unknown error";
}

async function uploadResume(
  insforge: Awaited<ReturnType<typeof createInsforgeServer>>,
  resumeKey: string,
  resumeFile: File,
): Promise<
  | { success: true; key: string; url: string }
  | { success: false; message: string; fieldErrors: Record<string, string> }
> {
  if (!isPdfFile(resumeFile)) {
    return {
      success: false,
      message: "Please upload a PDF resume.",
      fieldErrors: { resume: "Please upload a PDF resume." },
    };
  }

  if (resumeFile.size > maxResumeSize) {
    return {
      success: false,
      message: "Please upload a resume smaller than 5MB.",
      fieldErrors: { resume: "Please upload a resume smaller than 5MB." },
    };
  }

  const { data: uploadData, error: uploadError } = await insforge.storage
    .from("resumes")
    .upload(resumeKey, resumeFile);

  if (uploadError || !uploadData) {
    console.error("[actions/profile] resume upload", uploadError);
    return {
      success: false,
      message: "Resume upload failed. Please try again.",
      fieldErrors: { resume: "Resume upload failed. Please try again." },
    };
  }

  return {
    success: true,
    key: uploadData.key || resumeKey,
    url: uploadData.url,
  };
}

export async function uploadResumeAction(
  _previousState: ResumeActionState,
  formData: FormData,
): Promise<ResumeActionState> {
  try {
    const insforge = await createInsforgeServer();
    const {
      data: { user },
      error: userError,
    } = await insforge.auth.getCurrentUser();

    if (userError || !user) {
      return {
        success: false,
        message: "Please sign in again before uploading your resume.",
        fieldErrors: {},
        savedResumes: [],
      };
    }

    const resumeFile = getResumeFile(formData);

    if (!resumeFile) {
      return {
        success: false,
        message: "Select a PDF resume before uploading.",
        fieldErrors: { resume: "Select a PDF resume before uploading." },
        savedResumes: [],
      };
    }

    const { data: existingProfile } = await insforge.database
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();
    const existing = normalizeProfileRow(existingProfile, user.id, user.email ?? "");
    const existingResumes = await listSavedResumes(insforge, user.id, existing.resume_pdf_key);
    const resumeKey = buildResumeKey(user.id, existing.full_name, existingResumes.length + 1);
    const uploadResult = await uploadResume(insforge, resumeKey, resumeFile);

    if (!uploadResult.success) {
      return {
        ...uploadResult,
        savedResumes: await listSavedResumes(insforge, user.id, existing.resume_pdf_key),
      };
    }

    const mergedProfile = {
      ...existing,
      resume_pdf_url: uploadResult.url,
      resume_pdf_key: uploadResult.key,
    };
    const completion = getProfileCompletion(mergedProfile);
    const { error: saveError } = await insforge.database
      .from("profiles")
      .upsert({
        id: user.id,
        email: user.email ?? existing.email,
        resume_pdf_url: uploadResult.url,
        resume_pdf_key: uploadResult.key,
        is_complete: completion.isComplete,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (saveError) {
      console.error("[actions/profile] resume save", saveError);
      return {
        success: false,
        message: "Resume uploaded, but your profile could not be updated. Please try again.",
        fieldErrors: { resume: "Resume uploaded, but your profile could not be updated." },
        savedResumes: await listSavedResumes(insforge, user.id, existing.resume_pdf_key),
      };
    }

    await pruneSavedResumes(insforge, user.id, uploadResult.key);

    revalidatePath("/profile");

    return {
      success: true,
      message: "Resume uploaded.",
      fieldErrors: {},
      savedResumes: await listSavedResumes(insforge, user.id, uploadResult.key),
    };
  } catch (error) {
    console.error("[actions/profile] upload resume", getErrorMessage(error));
    return {
      success: false,
      message: "Resume upload failed. Please try again.",
      fieldErrors: {},
      savedResumes: [],
    };
  }
}

export async function deleteResumeAction(key: string): Promise<ResumeActionState> {
  try {
    const insforge = await createInsforgeServer();
    const {
      data: { user },
      error: userError,
    } = await insforge.auth.getCurrentUser();

    if (userError || !user) {
      return { success: false, message: "Please sign in again.", fieldErrors: {}, savedResumes: [] };
    }

    if (!isUserResumeKey(key, user.id)) {
      return { success: false, message: "Cannot delete this file.", fieldErrors: {}, savedResumes: [] };
    }

    const { error: deleteError } = await insforge.storage.from("resumes").remove(key);

    if (deleteError) {
      console.error("[actions/profile] delete resume", deleteError);
      return {
        success: false,
        message: "Could not delete resume. Please try again.",
        fieldErrors: {},
        savedResumes: [],
      };
    }

    const { data: profileRow } = await insforge.database
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();
    const existing = normalizeProfileRow(profileRow, user.id, user.email ?? "");
    const remaining = await listSavedResumes(insforge, user.id, "");

    if (existing.resume_pdf_key === key) {
      const next = remaining[0];
      await insforge.database
        .from("profiles")
        .upsert({
          id: user.id,
          email: existing.email,
          resume_pdf_url: next?.url ?? "",
          resume_pdf_key: next?.key ?? "",
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();
    }

    revalidatePath("/profile");

    const nextCurrentKey =
      existing.resume_pdf_key === key ? (remaining[0]?.key ?? "") : existing.resume_pdf_key;
    const savedResumes = remaining.map((r) => ({ ...r, isCurrent: r.key === nextCurrentKey }));

    return { success: true, message: "Resume deleted.", fieldErrors: {}, savedResumes };
  } catch (error) {
    console.error("[actions/profile] delete resume", getErrorMessage(error));
    return {
      success: false,
      message: "Could not delete resume. Please try again.",
      fieldErrors: {},
      savedResumes: [],
    };
  }
}

export async function saveProfileAction(
  _previousState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  try {
    const insforge = await createInsforgeServer();
    const {
      data: { user },
      error: userError,
    } = await insforge.auth.getCurrentUser();

    if (userError || !user) {
      return {
        success: false,
        message: "Please sign in again before saving your profile.",
        fieldErrors: {},
      };
    }

    const email = user.email ?? "";
    const profile = buildProfileFromForm(formData, user.id, email);
    const sectionValidation = getSectionSaveValidation(profile);
    const resumeFile = getResumeFile(formData);

    const { data: existingProfile } = await insforge.database
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();
    const existing = normalizeProfileRow(existingProfile, user.id, email);
    const payload: Record<string, unknown> = {
      id: user.id,
      email: profile.email,
      updated_at: new Date().toISOString(),
    };
    let mergedProfile = sectionValidation.completeSections.reduce<ProfileRecord>(
      (currentProfile, section) => applySectionToMergedProfile(currentProfile, profile, section),
      existing,
    );

    sectionValidation.completeSections.forEach((section) => {
      applyCompletedSection(payload, profile, section);
    });

    if (resumeFile) {
      const existingResumes = await listSavedResumes(insforge, user.id, existing.resume_pdf_key);
      const resumeKey = buildResumeKey(user.id, existing.full_name, existingResumes.length + 1);
      const uploadResult = await uploadResume(insforge, resumeKey, resumeFile);

      if (!uploadResult.success) {
        return uploadResult;
      }

      payload.resume_pdf_url = uploadResult.url;
      payload.resume_pdf_key = uploadResult.key;
      mergedProfile = {
        ...mergedProfile,
        resume_pdf_url: uploadResult.url,
        resume_pdf_key: uploadResult.key,
      };

      await pruneSavedResumes(insforge, user.id, uploadResult.key);
    }

    const savesProfileData = sectionValidation.completeSections.length > 0;
    const savesResume = Boolean(resumeFile);

    if (!savesProfileData && !savesResume) {
      return {
        success: false,
        message: "Complete at least one section before saving.",
        fieldErrors: sectionValidation.fieldErrors,
      };
    }

    const mergedCompletion = getProfileCompletion(mergedProfile);
    payload.is_complete = mergedCompletion.isComplete;

    const { error: saveError } = await insforge.database.from("profiles").upsert(payload).select().single();

    if (saveError) {
      console.error("[actions/profile] save", saveError);
      return {
        success: false,
        message: "Profile could not be saved. Please try again.",
        fieldErrors: {},
      };
    }

    if (!existing.is_complete && mergedCompletion.isComplete) {
      await capturePostHogEvent(user.id, "profile_completed", { userId: user.id });
    }

    revalidatePath("/profile");

    return {
      success: true,
      message:
        Object.keys(sectionValidation.fieldErrors).length > 0
          ? "Saved completed sections. Finish the highlighted fields before those sections can be saved."
          : "Profile saved.",
      fieldErrors: sectionValidation.fieldErrors,
    };
  } catch (error) {
    console.error("[actions/profile]", getErrorMessage(error));
    return {
      success: false,
      message: "Profile could not be saved. Please try again.",
      fieldErrors: {},
    };
  }
}
