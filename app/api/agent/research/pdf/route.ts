import { NextResponse } from "next/server";

import { createInsforgeServer } from "@/lib/insforge-server";

const BUCKET = "interview-prep";

type DbClient = {
  database: {
    from(table: string): {
      select(cols: string): {
        eq(col: string, val: string): {
          eq(col: string, val: string): {
            maybeSingle(): Promise<{ data: unknown; error: unknown }>;
          };
        };
      };
      update(patch: Record<string, unknown>): {
        eq(col: string, val: string): {
          eq(col: string, val: string): {
            eq(col: string, val: string): Promise<{ error: unknown }>;
          };
        };
      };
    };
  };
  storage: {
    from(bucket: string): {
      download(key: string): Promise<{ data: unknown; error: unknown }>;
      remove(key: string): Promise<{ error: unknown }>;
    };
  };
  auth: {
    getCurrentUser(): Promise<{ data: { user: { id: string } | null }; error: unknown }>;
  };
};

async function getStoredKey(insforge: DbClient, userId: string, jobId: string): Promise<string | null> {
  const { data } = await insforge.database
    .from("jobs")
    .select("research_pdf_key")
    .eq("id", jobId)
    .eq("user_id", userId)
    .maybeSingle();

  if (data && typeof data === "object" && !Array.isArray(data) && "research_pdf_key" in data) {
    const key = (data as Record<string, unknown>).research_pdf_key;
    return typeof key === "string" && key.length > 0 ? key : null;
  }

  return null;
}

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

    const url = new URL(request.url);
    const jobId = url.searchParams.get("jobId")?.trim() ?? "";

    if (!jobId) {
      return NextResponse.json({ success: false, error: "jobId required" }, { status: 400 });
    }

    const storageKey = await getStoredKey(insforge as unknown as DbClient, user.id, jobId);

    if (!storageKey) {
      return NextResponse.json({ success: false, error: "Report not found" }, { status: 404 });
    }

    const { data: blob, error: downloadError } = await (insforge as unknown as DbClient).storage
      .from(BUCKET)
      .download(storageKey);

    if (downloadError || !blob) {
      return NextResponse.json({ success: false, error: "Report not found" }, { status: 404 });
    }

    return new Response((blob as Blob).stream(), {
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Disposition": `attachment; filename="interview-prep.pdf"`,
        "Content-Type": "application/pdf",
      },
    });
  } catch (error) {
    console.error("[research/pdf] GET", error);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: Request): Promise<Response> {
  try {
    const insforge = await createInsforgeServer();
    const {
      data: { user },
      error: userError,
    } = await insforge.auth.getCurrentUser();

    if (userError || !user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as { jobId?: string };
    const jobId = body.jobId?.trim() ?? "";

    if (!jobId) {
      return NextResponse.json({ success: false, error: "jobId required" }, { status: 400 });
    }

    const storageKey = await getStoredKey(insforge as unknown as DbClient, user.id, jobId);

    if (storageKey) {
      await (insforge as unknown as DbClient).storage.from(BUCKET).remove(storageKey);
    }

    const { error: dbError } = await (insforge as unknown as DbClient).database
      .from("jobs")
      .update({
        company_research: null,
        research_pdf_key: null,
        research_pdf_url: null,
        interview_prep_pdf_url: null,
      })
      .eq("id", jobId)
      .eq("user_id", user.id)
      .eq("status", "accepted");

    if (dbError) {
      console.error("[research/pdf] DELETE db", dbError);
      return NextResponse.json({ success: false, error: "Could not clear research data" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[research/pdf] DELETE", error);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
