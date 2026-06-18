import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { generateCoverLetterFromProfile, generateResumeFromProfile } from "@/agent/generator";
import { createInsforgeServer } from "@/lib/insforge-server";
import { normalizeProfileRow } from "@/lib/profile-data";
import {
  GENERATED_COVER_LETTER_FILENAME,
  GENERATED_RESUME_FILENAME,
  getResumePrefix,
} from "@/lib/resume-storage";

type GenerateMode = "cv" | "cv_cover" | "cover";

export async function POST(request: Request): Promise<Response> {
  let mode: GenerateMode = "cv";
  try {
    const body = (await request.json()) as { mode?: string };
    if (body.mode === "cv_cover" || body.mode === "cover") {
      mode = body.mode;
    }
  } catch {
    // default to "cv"
  }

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
      console.error("[resume/generate] load profile", profileError);
      return NextResponse.json(
        { success: false, error: "Could not load your profile. Please try again." },
        { status: 500 },
      );
    }

    const profile = normalizeProfileRow(profileRow, user.id, user.email ?? "");

    if (!profile.full_name) {
      return NextResponse.json(
        { success: false, error: "Add your name to your profile before generating." },
        { status: 400 },
      );
    }

    let cvKey: string | undefined;
    let coverLetterKey: string | undefined;

    // ── CV generation ──────────────────────────────────────────────────────────
    if (mode === "cv" || mode === "cv_cover") {
      const cvResult = await generateResumeFromProfile(profile);

      if (!cvResult.success) {
        return NextResponse.json({ success: false, error: cvResult.error }, { status: 422 });
      }

      const storageKey = getResumePrefix(user.id) + GENERATED_RESUME_FILENAME;
      await insforge.storage.from("resumes").remove(storageKey);

      const pdfFile = new File([new Uint8Array(cvResult.buffer)], GENERATED_RESUME_FILENAME, {
        type: "application/pdf",
      });

      const { data: uploadData, error: uploadError } = await insforge.storage
        .from("resumes")
        .upload(storageKey, pdfFile);

      if (uploadError || !uploadData) {
        console.error("[resume/generate] cv upload", uploadError);
        return NextResponse.json(
          { success: false, error: "Could not save your generated resume. Please try again." },
          { status: 500 },
        );
      }

      cvKey = uploadData.key || storageKey;

      const { error: saveError } = await insforge.database
        .from("profiles")
        .upsert({
          id: user.id,
          email: user.email ?? profile.email,
          resume_pdf_key: cvKey,
          resume_pdf_url: uploadData.url,
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (saveError) {
        console.error("[resume/generate] upsert profile", saveError);
        return NextResponse.json(
          {
            success: false,
            error: "Resume generated but profile link could not be saved. Please try again.",
          },
          { status: 500 },
        );
      }
    }

    // ── Cover letter generation ────────────────────────────────────────────────
    if (mode === "cv_cover" || mode === "cover") {
      const clResult = await generateCoverLetterFromProfile(profile);

      if (!clResult.success) {
        if (cvKey) {
          // CV succeeded — return partial success with cover letter error
          revalidatePath("/profile");
          return NextResponse.json({ success: true, cvKey, coverLetterError: clResult.error });
        }
        return NextResponse.json({ success: false, error: clResult.error }, { status: 422 });
      }

      const clKey = getResumePrefix(user.id) + GENERATED_COVER_LETTER_FILENAME;
      await insforge.storage.from("resumes").remove(clKey);

      const clFile = new File([new Uint8Array(clResult.buffer)], GENERATED_COVER_LETTER_FILENAME, {
        type: "application/pdf",
      });

      const { data: clUpload, error: clUploadError } = await insforge.storage
        .from("resumes")
        .upload(clKey, clFile);

      if (clUploadError || !clUpload) {
        console.error("[resume/generate] cover letter upload", clUploadError);
        if (cvKey) {
          revalidatePath("/profile");
          return NextResponse.json({
            success: true,
            cvKey,
            coverLetterError: "Cover letter upload failed.",
          });
        }
        return NextResponse.json(
          { success: false, error: "Could not save your cover letter. Please try again." },
          { status: 500 },
        );
      }

      coverLetterKey = clUpload.key || clKey;
    }

    revalidatePath("/profile");
    return NextResponse.json({ success: true, cvKey, coverLetterKey });
  } catch (error) {
    console.error("[resume/generate]", error);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
