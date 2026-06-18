import { NextResponse } from "next/server";

import { extractProfileFromPdf } from "@/agent/extractor";
import { normalizeProfileRow } from "@/lib/profile-data";
import { createInsforgeServer } from "@/lib/insforge-server";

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
      console.error("[resume/extract] load profile", profileError);
      return NextResponse.json(
        { success: false, error: "Could not load your profile. Please try again." },
        { status: 500 },
      );
    }

    const profile = normalizeProfileRow(profileRow, user.id, user.email ?? "");

    if (!profile.resume_pdf_key) {
      return NextResponse.json(
        { success: false, error: "No resume uploaded. Upload a resume first." },
        { status: 400 },
      );
    }

    const { data: resumeBlob, error: resumeError } = await insforge.storage
      .from("resumes")
      .download(profile.resume_pdf_key);

    if (resumeError || !resumeBlob) {
      console.error("[resume/extract] download", resumeError);
      return NextResponse.json(
        { success: false, error: "Could not load your resume. Please try again." },
        { status: 500 },
      );
    }

    const arrayBuffer = await resumeBlob.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const result = await extractProfileFromPdf(buffer);

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 422 });
    }

    return NextResponse.json({ success: true, data: result.data });
  } catch (error) {
    console.error("[resume/extract]", error);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
