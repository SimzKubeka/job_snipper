import { NextResponse } from "next/server";

import { normalizeProfileRow } from "@/lib/profile-data";
import { createInsforgeServer } from "@/lib/insforge-server";
import { getResumeDisplayName, isUserResumeKey } from "@/lib/resume-storage";

export async function GET(request: Request): Promise<Response> {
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
      console.error("[resume/view] load profile", profileError);
      return NextResponse.json({ success: false, error: "Resume could not be loaded" }, { status: 500 });
    }

    const profile = normalizeProfileRow(profileRow, user.id, user.email ?? "");
    const requestedKey = new URL(request.url).searchParams.get("key")?.trim() ?? "";
    const resumeKey = requestedKey || profile.resume_pdf_key;

    if (!resumeKey) {
      return NextResponse.json({ success: false, error: "No resume uploaded" }, { status: 404 });
    }

    if (!isUserResumeKey(resumeKey, user.id)) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    const { data: resumeBlob, error: resumeError } = await insforge.storage
      .from("resumes")
      .download(resumeKey);

    if (resumeError || !resumeBlob) {
      console.error("[resume/view] download", resumeError);
      return NextResponse.json({ success: false, error: "Resume could not be loaded" }, { status: 500 });
    }

    return new Response(resumeBlob.stream(), {
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Disposition": `inline; filename="${getResumeDisplayName(resumeKey)}"`,
        "Content-Type": resumeBlob.type || "application/pdf",
      },
    });
  } catch (error) {
    console.error("[resume/view]", error);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
