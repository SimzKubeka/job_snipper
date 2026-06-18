import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { createInsforgeServer } from "@/lib/insforge-server";
import { normalizeProfileRow } from "@/lib/profile-data";
import {
  GENERATED_RESUME_FILENAME,
  buildSystemResumeKey,
  getResumePrefix,
  mapSavedResumes,
  pruneSavedResumes,
} from "@/lib/resume-storage";

export async function POST(): Promise<Response> {
  try {
    const insforge = await createInsforgeServer();
    const {
      data: { user },
      error: userError,
    } = await insforge.auth.getCurrentUser();

    if (userError || !user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { data: profileRow, error: profileError } = await insforge.database
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      console.error("[resume/save-generated] load profile", profileError);
      return NextResponse.json(
        { success: false, error: "Could not load your profile." },
        { status: 500 },
      );
    }

    const profile = normalizeProfileRow(profileRow, user.id, user.email ?? "");
    const sourceKey = getResumePrefix(user.id) + GENERATED_RESUME_FILENAME;

    const { data: blob, error: downloadError } = await insforge.storage
      .from("resumes")
      .download(sourceKey);

    if (downloadError || !blob) {
      return NextResponse.json(
        {
          success: false,
          error: "No generated resume found. Please generate one first.",
        },
        { status: 404 },
      );
    }

    const buffer = Buffer.from(await blob.arrayBuffer());
    const sysKey = buildSystemResumeKey(user.id, profile.full_name);
    const sysFileName = sysKey.split("/").pop()!;

    // Delete any existing same-month SYS key, then upload
    await insforge.storage.from("resumes").remove(sysKey);

    const pdfFile = new File([new Uint8Array(buffer)], sysFileName, { type: "application/pdf" });
    const { data: uploadData, error: uploadError } = await insforge.storage
      .from("resumes")
      .upload(sysKey, pdfFile);

    if (uploadError || !uploadData) {
      console.error("[resume/save-generated] upload", uploadError);
      return NextResponse.json(
        { success: false, error: "Could not save to library. Please try again." },
        { status: 500 },
      );
    }

    const savedKey = uploadData.key || sysKey;

    // Make the SYS file the profile's current resume (shows "Current" badge in list)
    const { error: upsertError } = await insforge.database
      .from("profiles")
      .upsert({
        id: user.id,
        email: user.email ?? profile.email,
        resume_pdf_key: savedKey,
        resume_pdf_url: uploadData.url,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (upsertError) {
      console.error("[resume/save-generated] upsert profile (non-fatal)", upsertError);
    }

    await pruneSavedResumes(insforge, user.id, savedKey);

    const prefix = getResumePrefix(user.id);
    const { data: listData } = await insforge.storage
      .from("resumes")
      .list({ prefix, limit: 50 });

    const savedResumes = mapSavedResumes(listData, user.id, savedKey);

    revalidatePath("/profile");

    return NextResponse.json({ success: true, savedResumes, savedKey });
  } catch (error) {
    console.error("[resume/save-generated]", error);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
