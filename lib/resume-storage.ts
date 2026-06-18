import type { SavedResume } from "@/types/profile";

const resumeBucketName = "resumes";
const resumeHistoryLimit = 10;
const resumeViewableLimit = 2;

export const GENERATED_RESUME_FILENAME = "generated-resume.pdf";
export const GENERATED_COVER_LETTER_FILENAME = "generated-cover-letter.pdf";

type StorageObject = {
  key: string;
  bucket: string;
  size: number;
  uploadedAt: string;
  url: string;
  mimeType?: string;
};

type StorageResponse<T> = {
  data: T | null;
  error: unknown;
};

type ResumeBucket = {
  list(options?: {
    prefix?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<StorageResponse<unknown>>;
  remove(path: string): Promise<StorageResponse<{ message: string }>>;
};

type ResumeStorageClient = {
  storage: {
    from(bucketName: string): ResumeBucket;
  };
};

export function getResumePrefix(userId: string): string {
  return `resumes/${userId}/`;
}

export function isUserResumeKey(key: string, userId: string): boolean {
  return key.startsWith(getResumePrefix(userId)) && key.toLowerCase().endsWith(".pdf");
}

export function getResumeDisplayName(key: string): string {
  const fileName = key.split("/").pop() ?? "resume.pdf";
  const withoutTimestamp = fileName.replace(/^\d+-/, "");
  return withoutTimestamp || "resume.pdf";
}

const MONTH_ABBR = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"] as const;

export function buildSystemResumeKey(userId: string, fullName: string): string {
  const now = new Date();
  const monthYear = `${MONTH_ABBR[now.getMonth()]}-${now.getFullYear()}`;
  const nameSlug =
    (fullName || "RESUME")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9 ]+/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "RESUME";
  return `${getResumePrefix(userId)}${nameSlug}-${monthYear}-SYS-RESUME.pdf`;
}

export function buildResumeKey(userId: string, fullName: string, versionNumber: number): string {
  const now = new Date();
  const monthYear = `${MONTH_ABBR[now.getMonth()]}-${now.getFullYear()}`;
  const nameSlug =
    fullName
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9 ]+/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "RESUME";
  return `${getResumePrefix(userId)}${nameSlug}-${monthYear}-(${versionNumber})-RESUME.pdf`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mapStorageObject(value: unknown, prefix = ""): StorageObject | null {
  if (!isRecord(value)) {
    return null;
  }

  // Storage list returns `name` (relative to prefix); upload response returns `key` (full path)
  const rawKey =
    typeof value.key === "string" ? value.key
    : typeof value.name === "string" ? value.name
    : null;

  if (!rawKey) {
    return null;
  }

  // Reconstruct the full path when the returned key is relative (doesn't include the prefix)
  const key = prefix && !rawKey.startsWith(prefix) ? `${prefix}${rawKey}` : rawKey;

  // Storage list uses created_at/updated_at; upload response uses uploadedAt
  const uploadedAt =
    typeof value.uploadedAt === "string" ? value.uploadedAt
    : typeof value.created_at === "string" ? value.created_at
    : typeof value.updated_at === "string" ? value.updated_at
    : "";

  return {
    key,
    bucket: typeof value.bucket === "string" ? value.bucket : resumeBucketName,
    size: typeof value.size === "number" ? value.size : 0,
    uploadedAt,
    url: typeof value.url === "string" ? value.url : "",
    mimeType: typeof value.mimeType === "string" ? value.mimeType : undefined,
  };
}

function getStorageObjects(listData: unknown, prefix = ""): StorageObject[] {
  const objects = Array.isArray(listData)
    ? listData
    : isRecord(listData) && Array.isArray(listData.data)
      ? listData.data
      : isRecord(listData) && Array.isArray(listData.objects)
        ? listData.objects
        : [];

  return objects.flatMap((object) => {
    const storageObject = mapStorageObject(object, prefix);
    return storageObject ? [storageObject] : [];
  });
}

export function mapSavedResumes(
  listData: unknown,
  userId: string,
  currentKey: string,
): SavedResume[] {
  const prefix = getResumePrefix(userId);

  return getStorageObjects(listData, prefix)
    .filter((object) => !object.key.endsWith("/" + GENERATED_RESUME_FILENAME))
    .filter((object) => !object.key.endsWith("/" + GENERATED_COVER_LETTER_FILENAME))
    .filter((object) => isUserResumeKey(object.key, userId))
    .sort((first, second) => {
      const dateSort =
        new Date(second.uploadedAt).getTime() - new Date(first.uploadedAt).getTime();

      return dateSort || second.key.localeCompare(first.key);
    })
    .map((object, index) => ({
      key: object.key,
      name: getResumeDisplayName(object.key),
      uploadedAt: object.uploadedAt,
      url: object.url,
      isCurrent: object.key === currentKey,
      isViewable: index < resumeViewableLimit,
    }));
}

export async function listSavedResumes(
  insforge: ResumeStorageClient,
  userId: string,
  currentKey: string,
): Promise<SavedResume[]> {
  const { data, error } = await insforge.storage
    .from(resumeBucketName)
    .list({ prefix: getResumePrefix(userId), limit: 20 });

  if (error) {
    console.error("[resume-storage] list", error);
    return [];
  }

  return mapSavedResumes(data, userId, currentKey);
}

export async function pruneSavedResumes(
  insforge: ResumeStorageClient,
  userId: string,
  currentKey: string,
): Promise<void> {
  const { data, error } = await insforge.storage
    .from(resumeBucketName)
    .list({ prefix: getResumePrefix(userId), limit: 20 });

  if (error || !data) {
    if (error) {
      console.error("[resume-storage] prune list", error);
    }

    return;
  }

  const orderedObjects = getStorageObjects(data, getResumePrefix(userId))
    .filter((object) => !object.key.endsWith("/" + GENERATED_RESUME_FILENAME))
    .filter((object) => !object.key.endsWith("/" + GENERATED_COVER_LETTER_FILENAME))
    .filter((object) => isUserResumeKey(object.key, userId))
    .sort((first, second) => {
      const dateSort =
        new Date(second.uploadedAt).getTime() - new Date(first.uploadedAt).getTime();

      return dateSort || second.key.localeCompare(first.key);
    });
  const keepKeys = new Set(orderedObjects.slice(0, resumeHistoryLimit).map((object) => object.key));
  keepKeys.add(currentKey);

  await Promise.all(
    orderedObjects
      .filter((object) => !keepKeys.has(object.key))
      .map(async (object) => {
        const { error: removeError } = await insforge.storage.from(resumeBucketName).remove(object.key);

        if (removeError) {
          console.error("[resume-storage] remove", removeError);
        }
      }),
  );
}
