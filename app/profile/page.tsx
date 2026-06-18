import type { ReactElement } from "react";
import { redirect } from "next/navigation";

import { AppNavbar } from "@/components/layout/AppNavbar";
import { ProfileAttentionBanner } from "@/components/profile/ProfileAttentionBanner";
import { ProfileInformationForm } from "@/components/profile/ProfileInformationForm";
import { getProfileCompletion } from "@/lib/profile-completion";
import { normalizeProfileRow } from "@/lib/profile-data";
import { createInsforgeServer } from "@/lib/insforge-server";
import { listSavedResumes } from "@/lib/resume-storage";

export default async function ProfilePage(): Promise<ReactElement> {
  const insforge = await createInsforgeServer();
  const {
    data: { user },
    error: userError,
  } = await insforge.auth.getCurrentUser();

  if (userError || !user) {
    redirect("/login?next=/profile");
  }

  const { data: profileRow, error: profileError } = await insforge.database
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("[profile/page] load profile", profileError);
  }

  const profile = normalizeProfileRow(profileRow, user.id, user.email ?? "");
  const completion = getProfileCompletion(profile);
  const savedResumes = await listSavedResumes(insforge, user.id, profile.resume_pdf_key);

  return (
    <main className="min-h-screen bg-background text-text-primary">
      <AppNavbar activePath="profile" />
      <section className="mx-auto flex max-w-360 flex-col items-center gap-8 px-6 py-8">
        <div className="flex w-full max-w-230 flex-col gap-8">
          <ProfileAttentionBanner
            completionPercentage={completion.percentage}
            missingFields={completion.missingFields}
          />
          <ProfileInformationForm initialProfile={profile} initialSavedResumes={savedResumes} />
        </div>
      </section>
    </main>
  );
}
