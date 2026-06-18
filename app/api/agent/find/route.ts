import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { detectAdzunaMarket, discoverAndSaveJobs, hasUsefulMatchingProfile } from "@/agent/adzuna";
import { createInsforgeServer } from "@/lib/insforge-server";
import { normalizeProfileRow } from "@/lib/profile-data";

type FindJobsBody = {
  jobTitle?: unknown;
  location?: unknown;
};

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as FindJobsBody;
    const jobTitle = typeof body.jobTitle === "string" ? body.jobTitle.trim() : "";
    const location = typeof body.location === "string" ? body.location.trim() : "";

    if (!jobTitle) {
      return NextResponse.json(
        { success: false, error: "Enter a job title before searching." },
        { status: 400 },
      );
    }

    const market = detectAdzunaMarket(location);

    if (!market.supported) {
      return NextResponse.json({ success: false, error: market.error }, { status: 400 });
    }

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
      console.error("[agent/find] load profile", profileError);
      return NextResponse.json(
        { success: false, error: "Could not load your profile. Please try again." },
        { status: 500 },
      );
    }

    const profile = normalizeProfileRow(profileRow, user.id, user.email ?? "");

    if (!hasUsefulMatchingProfile(profile)) {
      return NextResponse.json(
        {
          success: false,
          error: "Complete your profile with skills or work experience before searching for jobs.",
        },
        { status: 400 },
      );
    }

    const result = await discoverAndSaveJobs(insforge, user.id, profile, jobTitle, location);

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 });
    }

    revalidatePath("/find-jobs");

    return NextResponse.json(result);
  } catch (error) {
    console.error("[agent/find]", error);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
