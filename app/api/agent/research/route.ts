import { type NextRequest, NextResponse } from "next/server";

import { runCompanyResearch } from "@/agent/research";
import { createInsforgeServer } from "@/lib/insforge-server";

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const body = (await req.json()) as unknown;

    if (
      typeof body !== "object" ||
      body === null ||
      typeof (body as Record<string, unknown>).jobId !== "string"
    ) {
      return NextResponse.json(
        { success: false, error: "jobId is required." },
        { status: 400 },
      );
    }

    const { jobId } = body as { jobId: string };

    if (!jobId.trim()) {
      return NextResponse.json(
        { success: false, error: "jobId is required." },
        { status: 400 },
      );
    }

    const insforge = await createInsforgeServer();
    const {
      data: { user },
      error: userError,
    } = await insforge.auth.getCurrentUser();

    if (userError || !user) {
      return NextResponse.json(
        { success: false, error: "Please sign in to research companies." },
        { status: 401 },
      );
    }

    const result = await runCompanyResearch(insforge, user.id, jobId);

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 });
    }

    return NextResponse.json({ success: true, data: result.dossier, pdfUrl: result.pdfUrl });
  } catch (error) {
    console.error("[api/agent/research]", error);
    return NextResponse.json(
      { success: false, error: "Internal server error." },
      { status: 500 },
    );
  }
}
