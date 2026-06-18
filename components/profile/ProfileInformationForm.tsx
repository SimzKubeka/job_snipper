"use client";

import { startTransition, useEffect, useTransition, type ChangeEvent, type Dispatch, type ReactElement, type SetStateAction } from "react";
import { useActionState, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { deleteResumeAction, saveProfileAction, uploadResumeAction } from "@/actions/profile";
import { GenerateModal, type GenerateMode } from "@/components/profile/GenerateModal";
import { ResumeSection } from "@/components/profile/ResumeSection";
import { getProfileValidationErrors, getSectionSaveValidation } from "@/lib/profile-validation";
import type {
  Education,
  ExtractedProfile,
  ProfileActionState,
  ProfileRecord,
  ResumeActionState,
  SavedResume,
  WorkExperience,
} from "@/types/profile";

const inputClass =
  "mt-2 w-full rounded-md border border-border bg-surface px-3 py-3 text-sm font-medium leading-5 text-text-primary shadow-sm placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent";
const labelClass = "text-xs font-semibold uppercase leading-4 text-text-secondary";
const sectionClass = "border-t border-border pt-10";
const tagClass = "rounded-md bg-surface-muted px-3 py-2 text-xs font-semibold leading-4 text-text-dark";
const initialActionState: ProfileActionState = { success: false, message: "", fieldErrors: {} };
const initialResumeActionState: ResumeActionState = {
  success: false,
  message: "",
  fieldErrors: {},
  savedResumes: [],
};

type ProfileInformationFormProps = {
  initialProfile: ProfileRecord;
  initialSavedResumes: SavedResume[];
};

type ExtractionSnapshot = {
  fullName: string;
  phone: string;
  location: string;
  currentTitle: string;
  experienceLevel: string;
  yearsExperience: string;
  skills: string[];
  industries: string[];
  workExperience: WorkExperience[];
  education: Education;
  linkedinUrl: string;
  portfolioUrl: string;
};

function emptyRole(): WorkExperience {
  return {
    companyName: "",
    roleTitle: "",
    startDate: "",
    endDate: "",
    currentRole: false,
    responsibilities: "",
  };
}

function getSerializableRoles(roles: WorkExperience[]): WorkExperience[] {
  return roles.filter((role) =>
    [
      role.companyName,
      role.roleTitle,
      role.startDate,
      role.endDate,
      role.responsibilities,
    ].some((value) => value.trim().length > 0),
  );
}

function addListItem(
  draft: string,
  setDraft: Dispatch<SetStateAction<string>>,
  setItems: Dispatch<SetStateAction<string[]>>,
): void {
  const normalized = draft.trim();

  if (!normalized) {
    return;
  }

  setItems((items) => (items.includes(normalized) ? items : [...items, normalized]));
  setDraft("");
}

function normalizeDateInput(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  const slashMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);

  if (!slashMatch) {
    return "";
  }

  const day = slashMatch[1].padStart(2, "0");
  const month = slashMatch[2].padStart(2, "0");
  const year = slashMatch[3];

  return `${year}-${month}-${day}`;
}

function normalizeRoleDates(role: WorkExperience): WorkExperience {
  return {
    ...role,
    startDate: normalizeDateInput(role.startDate),
    endDate: normalizeDateInput(role.endDate),
  };
}

function countExtractedFields(data: ExtractedProfile): number {
  let count = 0;
  if (data.full_name) count++;
  if (data.phone) count++;
  if (data.location) count++;
  if (data.current_title) count++;
  if (data.experience_level) count++;
  if (data.years_experience != null) count++;
  if (data.skills?.length) count++;
  if (data.industries?.length) count++;
  if (data.work_experience?.length) count++;
  if (data.education && Object.values(data.education).some(Boolean)) count++;
  if (data.linkedin_url) count++;
  if (data.portfolio_url) count++;
  return count;
}

export function ProfileInformationForm({
  initialProfile,
  initialSavedResumes,
}: ProfileInformationFormProps): ReactElement {
  const [state, formAction, pending] = useActionState(saveProfileAction, initialActionState);
  const [resumeState, resumeFormAction, resumePending] = useActionState(
    uploadResumeAction,
    initialResumeActionState,
  );
  const [isDeletingResume, startDeleteTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const extractionSnapshotRef = useRef<ExtractionSnapshot | null>(null);

  const [resumeFileName, setResumeFileName] = useState("");
  const [savedResumes, setSavedResumes] = useState(initialSavedResumes);

  // Controlled fields needed for extraction
  const [fullName, setFullName] = useState(initialProfile.full_name);
  const [phone, setPhone] = useState(initialProfile.phone);
  const [location, setLocation] = useState(initialProfile.location);
  const [currentTitle, setCurrentTitle] = useState(initialProfile.current_title);
  const [yearsExperience, setYearsExperience] = useState(
    initialProfile.years_experience != null ? String(initialProfile.years_experience) : "",
  );
  const [linkedinUrl, setLinkedinUrl] = useState(initialProfile.linkedin_url);
  const [portfolioUrl, setPortfolioUrl] = useState(initialProfile.portfolio_url);

  const [skills, setSkills] = useState(initialProfile.skills);
  const [skillDraft, setSkillDraft] = useState("");
  const [industries, setIndustries] = useState(initialProfile.industries);
  const [industryDraft, setIndustryDraft] = useState("");
  const [jobTitlesSeeking, setJobTitlesSeeking] = useState(initialProfile.job_titles_seeking);
  const [jobTitleDraft, setJobTitleDraft] = useState("");
  const [preferredLocations, setPreferredLocations] = useState(initialProfile.preferred_locations);
  const [preferredLocationDraft, setPreferredLocationDraft] = useState("");
  const [workAuthorization, setWorkAuthorization] = useState(initialProfile.work_authorization);
  const [experienceLevel, setExperienceLevel] = useState(initialProfile.experience_level);
  const [remotePreference, setRemotePreference] = useState(initialProfile.remote_preference);
  const [coverLetterTone, setCoverLetterTone] = useState(initialProfile.cover_letter_tone);
  const [workExperience, setWorkExperience] = useState(
    initialProfile.work_experience.length > 0 ? initialProfile.work_experience.map(normalizeRoleDates) : [emptyRole()],
  );
  const [education, setEducation] = useState(initialProfile.education);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saveMessage, setSaveMessage] = useState("");

  // Extraction state
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractError, setExtractError] = useState("");
  const [extractedFieldCount, setExtractedFieldCount] = useState(0);

  // Generation state
  const router = useRouter();
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState("");
  const [generatedResumeKey, setGeneratedResumeKey] = useState("");
  const [generatedCoverLetterKey, setGeneratedCoverLetterKey] = useState("");
  const [isSavingGenerated, setIsSavingGenerated] = useState(false);

  useEffect(() => {
    if (resumeState.savedResumes.length > 0) {
      // useActionState has no callback — this is the only way to sync post-upload state
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSavedResumes(resumeState.savedResumes);
    }
  }, [resumeState.savedResumes]);

  const buildValidationProfile = (): ProfileRecord => {
    return {
      ...initialProfile,
      full_name: fullName,
      phone,
      location,
      current_title: currentTitle,
      experience_level: experienceLevel,
      years_experience: yearsExperience ? (Number.parseInt(yearsExperience, 10) || null) : null,
      skills,
      work_experience: getSerializableRoles(workExperience),
      education,
      job_titles_seeking: jobTitlesSeeking,
      remote_preference: remotePreference,
      cover_letter_tone: coverLetterTone,
      work_authorization: workAuthorization,
      linkedin_url: linkedinUrl,
      portfolio_url: portfolioUrl,
    };
  };

  const validateFields = (fieldNames: string[]): boolean => {
    const nextErrors = getProfileValidationErrors(buildValidationProfile());

    setFieldErrors((currentErrors) => {
      const updatedErrors = { ...currentErrors };

      fieldNames.forEach((fieldName) => {
        if (nextErrors[fieldName]) {
          updatedErrors[fieldName] = nextErrors[fieldName];
        } else {
          updatedErrors[fieldName] = "";
        }
      });

      return updatedErrors;
    });

    return fieldNames.every((fieldName) => !nextErrors[fieldName]);
  };

  const validateSave = (): boolean => {
    const sectionValidation = getSectionSaveValidation(buildValidationProfile());
    const nextErrors = sectionValidation.fieldErrors;

    setFieldErrors(nextErrors);

    const canSave = sectionValidation.completeSections.length > 0;

    if (!canSave) {
      setSaveMessage(
        Object.keys(nextErrors).length > 0
          ? "Complete every required field in a section before saving that section."
          : "Complete at least one section before saving.",
      );
    } else {
      setSaveMessage("");
    }

    return canSave;
  };

  const getError = (fieldName: string): string => {
    return fieldErrors[fieldName] ?? state.fieldErrors[fieldName] ?? "";
  };

  const getResumeError = (): string => {
    return fieldErrors.resume ?? resumeState.fieldErrors.resume ?? "";
  };

  const renderError = (fieldName: string): ReactElement | null => {
    const error = getError(fieldName);

    if (!error) {
      return null;
    }

    return <p className="mt-2 text-xs font-medium leading-4 text-error">{error}</p>;
  };

  const handleDeleteResume = (key: string): void => {
    startDeleteTransition(async () => {
      const result = await deleteResumeAction(key);
      if (result.success) {
        setSavedResumes(result.savedResumes);
      }
    });
  };

  const handleExtract = async (): Promise<void> => {
    setIsExtracting(true);
    setExtractError("");

    try {
      const response = await fetch("/api/resume/extract", { method: "POST" });
      const result = (await response.json()) as {
        success: boolean;
        data?: ExtractedProfile;
        error?: string;
      };

      if (!result.success || !result.data) {
        setExtractError(result.error ?? "Extraction failed. Please try again.");
        return;
      }

      const extracted = result.data;

      // Snapshot current values so the user can undo
      extractionSnapshotRef.current = {
        fullName,
        phone,
        location,
        currentTitle,
        experienceLevel,
        yearsExperience,
        skills,
        industries,
        workExperience,
        education,
        linkedinUrl,
        portfolioUrl,
      };

      // Apply extracted values
      if (extracted.full_name) setFullName(extracted.full_name);
      if (extracted.phone) setPhone(extracted.phone);
      if (extracted.location) setLocation(extracted.location);
      if (extracted.current_title) setCurrentTitle(extracted.current_title);
      if (extracted.experience_level) setExperienceLevel(extracted.experience_level);
      if (extracted.years_experience != null)
        setYearsExperience(String(extracted.years_experience));
      if (extracted.skills?.length) setSkills(extracted.skills);
      if (extracted.industries?.length) setIndustries(extracted.industries);
      if (extracted.work_experience?.length)
        setWorkExperience(extracted.work_experience.map(normalizeRoleDates));
      if (extracted.education && Object.values(extracted.education).some(Boolean))
        setEducation(extracted.education);
      if (extracted.linkedin_url) setLinkedinUrl(extracted.linkedin_url);
      if (extracted.portfolio_url) setPortfolioUrl(extracted.portfolio_url);

      setExtractedFieldCount(countExtractedFields(extracted));
      // Clear field errors after extraction populates values
      setFieldErrors({});
    } finally {
      setIsExtracting(false);
    }
  };

  const handleGenerate = async (mode: GenerateMode): Promise<void> => {
    setShowGenerateModal(false);
    setIsGenerating(true);
    setGenerateError("");
    setGeneratedResumeKey("");
    setGeneratedCoverLetterKey("");

    try {
      const response = await fetch("/api/resume/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode }),
      });
      const result = (await response.json()) as {
        success: boolean;
        cvKey?: string;
        coverLetterKey?: string;
        coverLetterError?: string;
        error?: string;
      };

      if (!result.success) {
        setGenerateError(result.error ?? "Generation failed. Please try again.");
        return;
      }

      if (result.cvKey) setGeneratedResumeKey(result.cvKey);
      if (result.coverLetterKey) setGeneratedCoverLetterKey(result.coverLetterKey);
      if (result.coverLetterError) setGenerateError(result.coverLetterError);

      router.refresh();
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveGenerated = async (): Promise<void> => {
    setIsSavingGenerated(true);

    try {
      const response = await fetch("/api/resume/save-generated", { method: "POST" });
      const result = (await response.json()) as {
        success: boolean;
        savedResumes?: typeof savedResumes;
        error?: string;
      };

      if (!result.success) {
        setGenerateError(result.error ?? "Could not save to library.");
        return;
      }

      if (result.savedResumes) {
        setSavedResumes(result.savedResumes);
      }

      router.refresh();
    } finally {
      setIsSavingGenerated(false);
    }
  };

  const handleUndoExtraction = (): void => {
    const snapshot = extractionSnapshotRef.current;

    if (!snapshot) {
      return;
    }

    setFullName(snapshot.fullName);
    setPhone(snapshot.phone);
    setLocation(snapshot.location);
    setCurrentTitle(snapshot.currentTitle);
    setExperienceLevel(snapshot.experienceLevel);
    setYearsExperience(snapshot.yearsExperience);
    setSkills(snapshot.skills);
    setIndustries(snapshot.industries);
    setWorkExperience(snapshot.workExperience);
    setEducation(snapshot.education);
    setLinkedinUrl(snapshot.linkedinUrl);
    setPortfolioUrl(snapshot.portfolioUrl);

    extractionSnapshotRef.current = null;
    setExtractedFieldCount(0);
  };

  const onResumeChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const file = event.currentTarget.files?.[0];
    setResumeFileName(file?.name ?? "");
    const uploadErrors: Record<string, string> = {};

    if (!file) {
      uploadErrors.resume = "";
    } else if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      uploadErrors.resume = "Please upload a PDF resume.";
    } else if (file.size > 5 * 1024 * 1024) {
      uploadErrors.resume = "Please upload a resume smaller than 5MB.";
    } else {
      uploadErrors.resume = "";
    }

    setFieldErrors((currentErrors) => {
      return {
        ...currentErrors,
        resume: uploadErrors.resume,
      };
    });

    if (!file || uploadErrors.resume) {
      return;
    }

    const formData = new FormData();
    formData.set("resume", file);
    startTransition(() => {
      resumeFormAction(formData);
    });
  };

  const onSelectResume = (): void => {
    fileInputRef.current?.click();
  };

  const removeItem = (item: string, setItems: Dispatch<SetStateAction<string[]>>): void => {
    setItems((items) => items.filter((current) => current !== item));
  };

  const clearFieldError = (fieldName: string): void => {
    setFieldErrors((currentErrors) => ({
      ...currentErrors,
      [fieldName]: "",
    }));
  };

  const addRequiredListItem = (
    draft: string,
    setDraft: Dispatch<SetStateAction<string>>,
    setItems: Dispatch<SetStateAction<string[]>>,
    fieldName: string,
  ): void => {
    const normalized = draft.trim();

    if (!normalized) {
      validateFields([fieldName]);
      return;
    }

    setItems((items) => (items.includes(normalized) ? items : [...items, normalized]));
    setDraft("");
    clearFieldError(fieldName);
    setSaveMessage("");
  };

  const removeRequiredItem = (
    item: string,
    setItems: Dispatch<SetStateAction<string[]>>,
    fieldName: string,
  ): void => {
    setItems((items) => {
      const nextItems = items.filter((current) => current !== item);

      setFieldErrors((currentErrors) => ({
        ...currentErrors,
        [fieldName]: nextItems.length > 0 ? "" : currentErrors[fieldName],
      }));

      return nextItems;
    });
  };

  const updateRole = (index: number, field: keyof WorkExperience, value: string | boolean): void => {
    setWorkExperience((roles) =>
      roles.map((role, roleIndex) => (roleIndex === index ? { ...role, [field]: value } : role)),
    );
  };

  const insertResponsibilitiesText = (index: number, prefix: string): void => {
    setWorkExperience((roles) =>
      roles.map((role, roleIndex) => {
        if (roleIndex !== index) {
          return role;
        }

        const separator = role.responsibilities.trim().length > 0 ? "\n" : "";

        return {
          ...role,
          responsibilities: `${role.responsibilities}${separator}${prefix}`,
        };
      }),
    );
    clearFieldError("workExperience");
  };

  const addRole = (): void => {
    setWorkExperience((roles) => (roles.length >= 3 ? roles : [...roles, emptyRole()]));
  };

  const removeRole = (index: number): void => {
    setWorkExperience((roles) => {
      const nextRoles = roles.filter((_role, roleIndex) => roleIndex !== index);
      return nextRoles.length > 0 ? nextRoles : [emptyRole()];
    });
    window.setTimeout(() => validateFields(["workExperience"]), 0);
  };

  const updateEducation = (field: keyof Education, value: string): void => {
    setEducation((currentEducation) => ({
      ...currentEducation,
      [field]: value,
    }));
  };

  return (
    <div className="flex flex-col gap-8">
      <GenerateModal
        isOpen={showGenerateModal}
        isGenerating={isGenerating}
        onClose={() => setShowGenerateModal(false)}
        onSelect={(mode) => { void handleGenerate(mode); }}
      />
      <ResumeSection
        error={getResumeError()}
        extractError={extractError}
        generateError={generateError}
        generatedResumeKey={generatedResumeKey}
        generatedCoverLetterKey={generatedCoverLetterKey}
        fileInputRef={fileInputRef}
        isDeleting={isDeletingResume}
        isExtracting={isExtracting}
        isGenerating={isGenerating}
        isSavingGenerated={isSavingGenerated}
        isSuccess={resumeState.success}
        isUploading={resumePending}
        message={resumeState.message}
        resumeFileName={resumeFileName}
        savedResumes={savedResumes}
        onDelete={handleDeleteResume}
        onExtract={() => { void handleExtract(); }}
        onGenerate={() => setShowGenerateModal(true)}
        onSaveGenerated={() => { void handleSaveGenerated(); }}
        onResumeChange={onResumeChange}
        onSelectResume={onSelectResume}
      />

      <form
        ref={formRef}
        action={formAction}
        onSubmit={(event) => {
          if (!validateSave()) {
            event.preventDefault();
          }
        }}
      >
      <section className="rounded-xl border border-border bg-surface p-8 shadow-sm">
        {extractedFieldCount > 0 ? (
          <div className="mb-6 flex flex-col gap-3 rounded-xl border border-accent bg-accent/5 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium leading-5 text-text-primary">
              <span className="font-semibold">{extractedFieldCount} field{extractedFieldCount !== 1 ? "s" : ""}</span> populated from your resume — review and save when ready.
            </p>
            <button
              type="button"
              onClick={handleUndoExtraction}
              className="shrink-0 rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium leading-5 text-text-primary shadow-sm hover:bg-surface-secondary"
            >
              Undo
            </button>
          </div>
        ) : null}

        <div>
          <h2 className="text-xl font-semibold leading-7 text-text-primary">Profile Information</h2>
          <p className="mt-1 text-sm font-medium leading-5 text-text-secondary">
            This context is used to accurately represent you in agent interactions.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-10 border-t border-border pt-10">
          <input name="skills" type="hidden" value={JSON.stringify(skills)} />
          <input name="industries" type="hidden" value={JSON.stringify(industries)} />
          <input name="work_experience" type="hidden" value={JSON.stringify(getSerializableRoles(workExperience))} />
          <input name="education" type="hidden" value={JSON.stringify(education)} />
          <input name="job_titles_seeking" type="hidden" value={JSON.stringify(jobTitlesSeeking)} />
          <input name="preferred_locations" type="hidden" value={JSON.stringify(preferredLocations)} />

          <div>
            <h3 className="text-base font-semibold leading-6 text-text-primary">Personal Info</h3>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <label>
                <span className={labelClass}>Full Name</span>
                <input
                  className={inputClass}
                  name="fullName"
                  onBlur={() => validateFields(["fullName"])}
                  onChange={(event) => setFullName(event.currentTarget.value)}
                  value={fullName}
                />
                {renderError("fullName")}
              </label>
              <label>
                <span className={labelClass}>Email</span>
                <input
                  className={`${inputClass} bg-surface-secondary`}
                  defaultValue={initialProfile.email}
                  disabled
                  name="email"
                />
                {renderError("email")}
              </label>
              <label>
                <span className={labelClass}>Phone Number</span>
                <input
                  className={inputClass}
                  name="phone"
                  onBlur={() => validateFields(["phone"])}
                  onChange={(event) => setPhone(event.currentTarget.value)}
                  placeholder="+1 (555) 000-0000"
                  value={phone}
                />
                {renderError("phone")}
              </label>
              <label>
                <span className={labelClass}>Location</span>
                <input
                  className={inputClass}
                  name="location"
                  onBlur={() => validateFields(["location"])}
                  onChange={(event) => setLocation(event.currentTarget.value)}
                  placeholder="City, Country"
                  value={location}
                />
                {renderError("location")}
              </label>
              <label>
                <span className={labelClass}>LinkedIn URL</span>
                <input
                  className={inputClass}
                  name="linkedinUrl"
                  onChange={(event) => setLinkedinUrl(event.currentTarget.value)}
                  value={linkedinUrl}
                />
              </label>
              <label>
                <span className={labelClass}>Portfolio / GitHub</span>
                <input
                  className={inputClass}
                  name="portfolioUrl"
                  onChange={(event) => setPortfolioUrl(event.currentTarget.value)}
                  value={portfolioUrl}
                />
              </label>
              <label>
                <span className={labelClass}>Work Authorization</span>
                <select
                  className={inputClass}
                  name="workAuthorization"
                  onBlur={() => validateFields(["workAuthorization"])}
                  onChange={(event) => {
                    setWorkAuthorization(event.currentTarget.value);
                    clearFieldError("workAuthorization");
                  }}
                  value={workAuthorization}
                >
                  <option value="">Select status</option>
                  <option value="citizen">Citizen</option>
                  <option value="permanent_resident">Permanent resident</option>
                  <option value="visa_required">Visa required</option>
                </select>
                {renderError("workAuthorization")}
              </label>
            </div>
          </div>

          <div className={sectionClass}>
            <h3 className="text-base font-semibold leading-6 text-text-primary">Professional Info</h3>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <label className="md:col-span-2">
                <span className={labelClass}>Current/Recent Job Title</span>
                <input
                  className={inputClass}
                  name="currentTitle"
                  onBlur={() => validateFields(["currentTitle"])}
                  onChange={(event) => setCurrentTitle(event.currentTarget.value)}
                  value={currentTitle}
                />
                {renderError("currentTitle")}
              </label>
              <label>
                <span className={labelClass}>Experience Level</span>
                <select
                  className={inputClass}
                  name="experienceLevel"
                  onBlur={() => validateFields(["experienceLevel"])}
                  onChange={(event) => {
                    setExperienceLevel(event.currentTarget.value);
                    clearFieldError("experienceLevel");
                  }}
                  value={experienceLevel}
                >
                  <option value="">Select level</option>
                  <option value="junior">Junior</option>
                  <option value="mid">Mid-level</option>
                  <option value="senior">Senior</option>
                  <option value="lead">Lead</option>
                </select>
                {renderError("experienceLevel")}
              </label>
              <label>
                <span className={labelClass}>Years of Experience</span>
                <input
                  className={inputClass}
                  name="yearsExperience"
                  onBlur={() => validateFields(["yearsExperience"])}
                  onChange={(event) => setYearsExperience(event.currentTarget.value)}
                  type="number"
                  min="0"
                  value={yearsExperience}
                />
                {renderError("yearsExperience")}
              </label>
              <div className="md:col-span-2">
                <span className={labelClass}>Skills</span>
                <div className="mt-2 flex gap-2">
                  <input
                    className={inputClass.replace("mt-2 ", "")}
                    name="skillDraft"
                    onChange={(event) => setSkillDraft(event.currentTarget.value)}
                    placeholder="Add a skill"
                    value={skillDraft}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      addRequiredListItem(skillDraft, setSkillDraft, setSkills, "skills");
                    }}
                    className="rounded-md bg-surface-secondary px-4 py-3 text-sm font-semibold text-text-primary hover:bg-surface-tertiary"
                  >
                    Add
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <button key={skill} type="button" onClick={() => removeRequiredItem(skill, setSkills, "skills")} className={tagClass}>
                      {skill} x
                    </button>
                  ))}
                </div>
                {renderError("skills")}
              </div>
              <div className="md:col-span-2">
                <span className={labelClass}>Industries Worked In (Optional)</span>
                <div className="mt-2 flex gap-2">
                  <input
                    className={inputClass.replace("mt-2 ", "")}
                    name="industryDraft"
                    onChange={(event) => setIndustryDraft(event.currentTarget.value)}
                    placeholder="E.g. FinTech, Healthcare"
                    value={industryDraft}
                  />
                  <button
                    type="button"
                    onClick={() => addListItem(industryDraft, setIndustryDraft, setIndustries)}
                    className="rounded-md bg-surface-secondary px-4 py-3 text-sm font-semibold text-text-primary hover:bg-surface-tertiary"
                  >
                    Add
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {industries.map((industry) => (
                    <button key={industry} type="button" onClick={() => removeItem(industry, setIndustries)} className={tagClass}>
                      {industry} x
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className={sectionClass}>
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-base font-semibold leading-6 text-text-primary">Work Experience</h3>
              <button type="button" onClick={addRole} className="text-sm font-semibold leading-5 text-accent hover:text-accent-dark">
                + Add role
              </button>
            </div>
            <div className="mt-6 flex flex-col gap-5">
              {workExperience.map((role, index) => (
                <div key={index} className="rounded-xl border border-border bg-surface-secondary p-5">
                  <div className="mb-5 flex items-center justify-between gap-4">
                    <p className="text-sm font-semibold leading-5 text-text-primary">Role {index + 1}</p>
                    {workExperience.length > 1 ? (
                      <button type="button" onClick={() => removeRole(index)} className="text-sm font-semibold leading-5 text-error">
                        Remove
                      </button>
                    ) : null}
                  </div>
                  <div className="grid gap-5 md:grid-cols-2">
                    <label>
                      <span className={labelClass}>Company Name</span>
                      <input
                        className={inputClass}
                        onBlur={() => validateFields(["workExperience"])}
                        onChange={(event) => updateRole(index, "companyName", event.currentTarget.value)}
                        value={role.companyName}
                      />
                    </label>
                    <label>
                      <span className={labelClass}>Job Title</span>
                      <input
                        className={inputClass}
                        onBlur={() => validateFields(["workExperience"])}
                        onChange={(event) => updateRole(index, "roleTitle", event.currentTarget.value)}
                        value={role.roleTitle}
                      />
                    </label>
                    <label>
                      <span className={labelClass}>Start Date</span>
                      <input
                        className={inputClass}
                        onChange={(event) => updateRole(index, "startDate", event.currentTarget.value)}
                        type="date"
                        value={role.startDate}
                      />
                    </label>
                    <div>
                      <div className="mb-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <span className={labelClass}>End Date</span>
                        <label className="flex items-center gap-2 text-xs font-medium leading-4 text-text-secondary">
                          <input
                            className="size-4 accent-accent"
                            checked={role.currentRole}
                            onChange={(event) => updateRole(index, "currentRole", event.currentTarget.checked)}
                            type="checkbox"
                          />
                          Currently working here
                        </label>
                      </div>
                      <input
                        className={inputClass.replace("mt-2 ", "")}
                        disabled={role.currentRole}
                        onChange={(event) => updateRole(index, "endDate", event.currentTarget.value)}
                        placeholder="Present"
                        type="date"
                        value={role.endDate}
                      />
                    </div>
                    <label className="md:col-span-2">
                      <span className={labelClass}>Key Responsibilities</span>
                      <div className="mt-2 flex rounded-t-md border border-b-0 border-border bg-surface px-2 py-2">
                        <button
                          type="button"
                          onClick={() => insertResponsibilitiesText(index, "- ")}
                          className="rounded-md px-3 py-1 text-xs font-semibold leading-4 text-text-primary hover:bg-surface-secondary"
                        >
                          Bullet
                        </button>
                      </div>
                      <textarea
                        className={`${inputClass.replace("mt-2 ", "")} min-h-32 resize-y rounded-t-none`}
                        onBlur={() => validateFields(["workExperience"])}
                        onChange={(event) => updateRole(index, "responsibilities", event.currentTarget.value)}
                        placeholder="- Built and shipped..."
                        value={role.responsibilities}
                      />
                    </label>
                  </div>
                  {index === 0 ? renderError("workExperience") : null}
                </div>
              ))}
            </div>
          </div>

          <div className={sectionClass}>
            <h3 className="text-base font-semibold leading-6 text-text-primary">Education</h3>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <label>
                <span className={labelClass}>Highest Degree</span>
                <select
                  className={inputClass}
                  onChange={(event) => updateEducation("highestDegree", event.currentTarget.value)}
                  onBlur={() => validateFields(["highestDegree"])}
                  value={education.highestDegree}
                >
                  <option value="">Select degree</option>
                  <option value="high_school">High School</option>
                  <option value="bachelors">Bachelor&apos;s degree</option>
                  <option value="masters">Master&apos;s degree</option>
                  <option value="doctorate">Doctorate</option>
                </select>
                {renderError("highestDegree")}
              </label>
              <label>
                <span className={labelClass}>Field of Study</span>
                <input
                  className={inputClass}
                  onChange={(event) => updateEducation("fieldOfStudy", event.currentTarget.value)}
                  onBlur={() => validateFields(["fieldOfStudy"])}
                  value={education.fieldOfStudy}
                />
                {renderError("fieldOfStudy")}
              </label>
              <label>
                <span className={labelClass}>Institution Name</span>
                <input
                  className={inputClass}
                  onChange={(event) => updateEducation("institutionName", event.currentTarget.value)}
                  onBlur={() => validateFields(["institutionName"])}
                  placeholder="E.g. State University"
                  value={education.institutionName}
                />
                {renderError("institutionName")}
              </label>
              <label>
                <span className={labelClass}>Graduation Year</span>
                <input
                  className={inputClass}
                  onChange={(event) => updateEducation("graduationYear", event.currentTarget.value)}
                  onBlur={() => validateFields(["graduationYear"])}
                  placeholder="YYYY"
                  value={education.graduationYear}
                />
                {renderError("graduationYear")}
              </label>
            </div>
          </div>

          <div className={sectionClass}>
            <h3 className="text-base font-semibold leading-6 text-text-primary">Job Preferences</h3>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <span className={labelClass}>Job Titles Seeking</span>
                <div className="mt-2 flex gap-2">
                  <input
                    className={inputClass.replace("mt-2 ", "")}
                    onChange={(event) => setJobTitleDraft(event.currentTarget.value)}
                    placeholder="E.g. Frontend Engineer"
                    value={jobTitleDraft}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      addRequiredListItem(jobTitleDraft, setJobTitleDraft, setJobTitlesSeeking, "jobTitlesSeeking");
                    }}
                    className="rounded-md bg-surface-secondary px-4 py-3 text-sm font-semibold text-text-primary hover:bg-surface-tertiary"
                  >
                    Add
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {jobTitlesSeeking.map((title) => (
                    <button key={title} type="button" onClick={() => removeRequiredItem(title, setJobTitlesSeeking, "jobTitlesSeeking")} className={tagClass}>
                      {title} x
                    </button>
                  ))}
                </div>
                {renderError("jobTitlesSeeking")}
              </div>
              <label>
                <span className={labelClass}>Remote Preference</span>
                <select
                  className={inputClass}
                  name="remotePreference"
                  onBlur={() => validateFields(["remotePreference"])}
                  onChange={(event) => {
                    setRemotePreference(event.currentTarget.value);
                    clearFieldError("remotePreference");
                  }}
                  value={remotePreference}
                >
                  <option value="">Select preference</option>
                  <option value="any">Any</option>
                  <option value="remote">Remote</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="onsite">Onsite</option>
                </select>
                {renderError("remotePreference")}
              </label>
              <label>
                <span className={labelClass}>Salary Expectation (Optional)</span>
                <input className={inputClass} defaultValue={initialProfile.salary_expectation} name="salaryExpectation" placeholder="E.g. $120k+" />
              </label>
              <div className="md:col-span-2">
                <span className={labelClass}>Preferred Locations (Optional)</span>
                <div className="mt-2 flex gap-2">
                  <input
                    className={inputClass.replace("mt-2 ", "")}
                    onChange={(event) => setPreferredLocationDraft(event.currentTarget.value)}
                    placeholder="E.g. New York, London"
                    value={preferredLocationDraft}
                  />
                  <button
                    type="button"
                    onClick={() => addListItem(preferredLocationDraft, setPreferredLocationDraft, setPreferredLocations)}
                    className="rounded-md bg-surface-secondary px-4 py-3 text-sm font-semibold text-text-primary hover:bg-surface-tertiary"
                  >
                    Add
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {preferredLocations.map((location) => (
                    <button key={location} type="button" onClick={() => removeItem(location, setPreferredLocations)} className={tagClass}>
                      {location} x
                    </button>
                  ))}
                </div>
              </div>
              <label className="md:col-span-2">
                <span className={labelClass}>Cover Letter Tone</span>
                <select
                  className={inputClass}
                  name="coverLetterTone"
                  onBlur={() => validateFields(["coverLetterTone"])}
                  onChange={(event) => {
                    setCoverLetterTone(event.currentTarget.value);
                    clearFieldError("coverLetterTone");
                  }}
                  value={coverLetterTone}
                >
                  <option value="">Select tone</option>
                  <option value="formal">Formal</option>
                  <option value="casual">Casual</option>
                  <option value="enthusiastic">Enthusiastic</option>
                </select>
                {renderError("coverLetterTone")}
              </label>
            </div>
          </div>

          {state.message || saveMessage ? (
            <p
              aria-live="polite"
              className={`text-sm font-medium leading-5 ${state.success && !saveMessage ? "text-success-foreground" : "text-error"}`}
            >
              {saveMessage || state.message}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={pending}
            className="rounded-md bg-accent px-5 py-4 text-sm font-semibold leading-5 text-accent-foreground shadow-sm hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </section>
      </form>
    </div>
  );
}
