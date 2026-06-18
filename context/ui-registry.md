# UI Registry

Living document. Updated after every component is built. Read this before building any new component — match existing patterns exactly before inventing new ones.

---

## How to Use

Before building any component:

1. Check if a similar component already exists here
2. If yes — match its exact classes
3. If no — build it following ui-rules.md and ui-tokens.md, then add it here

After building any component — update this file with the component name, file path, and exact classes used.

---

## Components

### Feature 04 Database Schema

File: no UI files changed
Last updated: 2026-06-09

| Property         | Class |
| ---------------- | ----- |
| Background       | none  |
| Border           | none  |
| Border radius    | none  |
| Text - primary   | none  |
| Text - secondary | none  |
| Spacing          | none  |
| Hover state      | none  |
| Shadow           | none  |
| Accent usage     | none  |

**Pattern notes:**
Feature 04 only created InsForge backend tables, RLS policies, indexes, and the
private `resumes` storage bucket. No component or visual pattern changed.

### Landing Page Header

File: app/page.tsx
Last updated: 2026-06-09

| Property         | Class                                                                 |
| ---------------- | --------------------------------------------------------------------- |
| Background       | `bg-surface`                                                          |
| Border           | `border-b border-border`                                              |
| Border radius    | none                                                                  |
| Text - primary   | `text-sm font-medium text-text-dark`                                  |
| Text - secondary | none                                                                  |
| Spacing          | `h-16 px-6 gap-8`                                                     |
| Hover state      | `hover:text-accent`                                                   |
| Shadow           | none                                                                  |
| Accent usage     | `text-accent`, `bg-text-slate text-accent-foreground` for CTA buttons |

**Pattern notes:**
Landing headers use a full-width white surface with a token border and compact
14px navigation. Primary CTA buttons in the landing header use the dark text
token as the background to match the supplied design.

### Landing Page CTA Button Pair

File: app/page.tsx
Last updated: 2026-06-09

| Property         | Class                                                                                    |
| ---------------- | ---------------------------------------------------------------------------------------- |
| Background       | `bg-text-slate`, `bg-surface`                                                            |
| Border           | `border border-border` for secondary buttons                                             |
| Border radius    | `rounded-md`                                                                             |
| Text - primary   | `text-sm font-medium text-accent-foreground`, `text-sm font-medium text-text-primary`    |
| Text - secondary | none                                                                                     |
| Spacing          | `px-6 py-3 gap-3`                                                                        |
| Hover state      | `hover:bg-overlay`, `hover:bg-surface-secondary`                                         |
| Shadow           | `shadow-sm`                                                                              |
| Accent usage     | Primary CTA uses `text-accent-foreground`; secondary keeps neutral token colors          |

**Pattern notes:**
Landing CTA pairs use one filled dark button and one bordered white button.
They stack on small screens and sit inline from the `sm` breakpoint.

### Landing Page Feature Section

File: app/page.tsx
Last updated: 2026-06-09

| Property         | Class                                                                         |
| ---------------- | ----------------------------------------------------------------------------- |
| Background       | `bg-surface`, `bg-surface-muted`, `landing-grid`                              |
| Border           | `border-b border-border`, `divide-y divide-border`, `border-l border-accent`  |
| Border radius    | none for sections, `rounded-xl` for embedded preview assets                   |
| Text - primary   | `text-3xl font-semibold text-text-slate`, `text-base font-semibold text-text-primary` |
| Text - secondary | `text-sm font-medium text-text-secondary`                                     |
| Spacing          | `px-6 py-16`, `md:px-16`, `lg:px-20`, `mt-12`, `pl-6`, `py-7`                 |
| Hover state      | none                                                                          |
| Shadow           | `shadow-lg` on preview assets                                                 |
| Accent usage     | `border-accent` for search features, `border-success` for match features      |

**Pattern notes:**
Landing feature sections alternate text and preview visuals on a two-column
grid. Keep the content panels uncarded and use white/muted section bands for
contrast.

### Landing Page Testimonial

File: app/page.tsx
Last updated: 2026-06-09

| Property         | Class                                                                    |
| ---------------- | ------------------------------------------------------------------------ |
| Background       | `bg-surface`, `landing-stripes`                                          |
| Border           | `border-b border-border`                                                 |
| Border radius    | `rounded-full` for avatar only                                           |
| Text - primary   | `text-2xl font-semibold text-text-darker`, `text-sm font-semibold text-text-primary` |
| Text - secondary | `text-xs font-medium text-text-muted`                                    |
| Spacing          | `px-6 py-24`, `mt-8`, `gap-3`                                            |
| Hover state      | none                                                                     |
| Shadow           | none                                                                     |
| Accent usage     | `text-accent` for uppercase eyebrow                                      |

**Pattern notes:**
Testimonials use a centered, editorial block with the stripe texture utility,
but keep text colors and avatar treatment consistent with product surfaces.

### Auth Login Card

File: app/(auth)/login/page.tsx
Last updated: 2026-06-09

| Property         | Class                                                                         |
| ---------------- | ----------------------------------------------------------------------------- |
| Background       | `bg-background`, `bg-surface`, `landing-glow`, `landing-grid`, `bg-surface-muted` |
| Border           | `border border-border`                                                        |
| Border radius    | `rounded-xl`                                                                  |
| Text - primary   | `text-3xl font-semibold text-text-black`, `text-sm font-medium text-text-primary` |
| Text - secondary | `text-sm font-medium text-text-secondary`, `text-xs font-medium text-text-muted`, `text-xs font-medium text-error` |
| Spacing          | `h-16 px-6`, `px-6 py-16`, `p-6`, `mt-4`, `mt-8`, `gap-8`, `gap-6`, `space-y-3` |
| Hover state      | `hover:text-accent`, `hover:bg-surface-secondary`                             |
| Shadow           | `shadow-sm`, `shadow-xl`                                                      |
| Accent usage     | `text-accent` for eyebrow text                                                |

**Pattern notes:**
Auth screens use the landing page's header/footer rhythm, white surfaces, token
borders, and a real product preview image. OAuth buttons use the secondary
button pattern rather than filled brand colors.

### App Navbar

File: components/layout/AppNavbar.tsx
Last updated: 2026-06-09

| Property         | Class                                                    |
| ---------------- | -------------------------------------------------------- |
| Background       | `bg-surface`                                             |
| Border           | `border-b border-border`                                 |
| Border radius    | none                                                     |
| Text - primary   | `text-sm font-medium text-text-dark`, `text-accent`      |
| Text - secondary | none                                                     |
| Spacing          | `h-16 px-6 gap-8`                                        |
| Hover state      | `hover:text-accent`, `hover:bg-surface-secondary`        |
| Shadow           | none                                                     |
| Accent usage     | Active navigation uses `text-accent` only                |

**Pattern notes:**
Authenticated navigation matches the landing header height, logo size, white
surface, and border treatment. Active route state is color-only.

### Protected Route Placeholder Card

File: app/dashboard/page.tsx, app/profile/page.tsx, app/find-jobs/page.tsx
Last updated: 2026-06-09

| Property         | Class                                                       |
| ---------------- | ----------------------------------------------------------- |
| Background       | `bg-background`, `bg-surface`                               |
| Border           | `border border-border`                                      |
| Border radius    | `rounded-xl`                                                |
| Text - primary   | `text-base font-semibold text-text-primary`                 |
| Text - secondary | `text-sm font-medium text-text-secondary`                   |
| Spacing          | `p-8`, `p-6`, `mt-2`                                        |
| Hover state      | none                                                        |
| Shadow           | `shadow-sm`                                                 |
| Accent usage     | none                                                        |

**Pattern notes:**
Temporary protected page shells use the normal product card pattern so route
verification pages do not introduce a separate visual language before the full
dashboard, profile, and find-jobs UIs are built.

### Auth Action Buttons

File: components/auth/OAuthButtons.tsx, components/auth/SignOutButton.tsx
Last updated: 2026-06-09

| Property         | Class                                                                 |
| ---------------- | --------------------------------------------------------------------- |
| Background       | `bg-surface`                                                          |
| Border           | `border border-border`                                                |
| Border radius    | `rounded-md`                                                          |
| Text - primary   | `text-sm font-medium text-text-primary`                               |
| Text - secondary | `text-xs font-medium text-error`, `disabled:text-text-muted`          |
| Spacing          | `h-11 px-4`, `px-4 py-2`, `space-y-3`                                 |
| Hover state      | `hover:bg-surface-secondary`, `disabled:cursor-not-allowed`           |
| Shadow           | `shadow-sm` for full-width OAuth buttons                              |
| Accent usage     | none                                                                  |

**Pattern notes:**
Auth actions use the secondary button style: white surface, token border,
compact 14px text, and muted disabled text. OAuth provider buttons are full
width and 44px tall; navbar sign-out keeps the same visual language with
content-sized padding.

### PostHog Provider

File: app/providers.tsx, app/posthog-pageview.tsx
Last updated: 2026-06-09

| Property         | Class |
| ---------------- | ----- |
| Background       | none  |
| Border           | none  |
| Border radius    | none  |
| Text - primary   | none  |
| Text - secondary | none  |
| Spacing          | none  |
| Hover state      | none  |
| Shadow           | none  |
| Accent usage     | none  |

**Pattern notes:**
Analytics providers and pageview trackers render no visible UI. Keep them as
small client-only components nested under the root layout so analytics does not
change visual patterns or widen the layout client boundary.

### Profile Attention Banner

File: components/profile/ProfileAttentionBanner.tsx
Last updated: 2026-06-09

| Property         | Class                                                                 |
| ---------------- | --------------------------------------------------------------------- |
| Background       | `bg-surface`                                                          |
| Border           | `border border-error/20`                                              |
| Border radius    | `rounded-xl`, `rounded-full` for the completion ring                  |
| Text - primary   | `text-xl font-semibold text-text-primary`, `text-3xl font-semibold`   |
| Text - secondary | `text-sm font-medium text-text-secondary`, `text-xs font-semibold text-error` |
| Spacing          | `p-8`, `gap-8`, `mt-3`, `mt-5`, `gap-2`                               |
| Hover state      | none                                                                  |
| Shadow           | `shadow-sm`                                                           |
| Accent usage     | `text-error`, `bg-error/10`, `.profile-completion-ring`               |

**Pattern notes:**
Profile warning surfaces keep the normal white card treatment but use a subtle
error border and token-based red badges. Completion rings use the
`.profile-completion-ring` utility in `app/globals.css` rather than inline
styles.

### Profile Resume Section

File: components/profile/ResumeSection.tsx
Last updated: 2026-06-18

| Property           | Class                                                                                    |
| ------------------ | ---------------------------------------------------------------------------------------- |
| Section background | `bg-surface`                                                                             |
| Section border     | `border border-border`, `shadow-sm`, `rounded-xl`                                        |
| Upload zone        | `border border-dashed border-border-muted bg-surface-secondary rounded-xl`               |
| Upload zone (full) | `px-6 py-12 text-center` — shown when no saved resumes exist                            |
| Upload zone (compact) | `px-5 py-4` row — shown when saved resumes exist; hides the icon and large body text |
| Row background     | `bg-surface` for viewable, `bg-surface-secondary opacity-60` for archived                |
| Row border         | `border border-border rounded-md`                                                        |
| Row spacing        | `px-4 py-3`                                                                              |
| Text — primary     | `text-sm font-semibold leading-5 text-text-primary`                                      |
| Text — secondary   | `text-xs font-medium leading-4 text-text-secondary`                                      |
| Text — section heading | `text-xl font-semibold leading-7 text-text-primary`                                 |
| Text — subsection heading | `text-base font-semibold leading-6 text-text-primary`                          |
| Button — secondary | `rounded-md border border-border bg-surface px-5 py-2.5 text-sm font-medium shadow-sm hover:bg-surface-secondary disabled:cursor-not-allowed disabled:opacity-60` |
| Button — icon (delete) | `flex size-8 items-center justify-center rounded-md border border-border bg-surface text-text-secondary shadow-sm hover:bg-error hover:text-error-foreground disabled:cursor-not-allowed disabled:opacity-50` |
| Button — primary (accent) | `rounded-md bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground shadow-sm` |
| Badge — current    | `rounded-full bg-success-lightest px-2 py-0.5 text-xs font-medium leading-4 text-success-foreground` |
| Badge — archived   | `rounded-full bg-surface-muted px-2 py-0.5 text-xs font-medium leading-4 text-text-muted` |
| Hover state        | `hover:bg-surface-secondary` (secondary buttons), `hover:bg-error hover:text-error-foreground` (delete icon) |
| Shadow             | `shadow-sm`                                                                              |
| Section divider    | `border-t border-border pt-6 mt-6`                                                       |

**Pattern notes:**
- The upload zone switches between a full dashed box (no saves) and a compact row (saves exist). Both use `border-dashed border-border-muted bg-surface-secondary rounded-xl`.
- Delete icon button uses a destructive hover: `hover:bg-error hover:text-error-foreground`. This is the only place in the UI that uses the error token as a background on hover — use it only for irreversible destructive actions.
- Archived rows (`!isViewable`) use `opacity-60` on the whole row wrapper, not on individual elements. Maintain this approach for any disabled list items.
- The "Current" badge uses `bg-success-lightest`; the "Archived" badge uses `bg-surface-muted`. Both are pill-shaped (`rounded-full`) with 12px text.
- The disabled View span for archived rows is a `<span>` (not a `<button>` or `<a>`), rendered with `cursor-not-allowed` and `text-text-muted` to signal unavailability without a focusable element.
- Icon-only buttons use `size-8` (32px square) with centered content; never mix text + icon in this slot.

### Profile Information Form

File: components/profile/ProfileInformationForm.tsx
Last updated: 2026-06-09

| Property         | Class                                                                 |
| ---------------- | --------------------------------------------------------------------- |
| Background       | `bg-surface`, `bg-surface-secondary`, `bg-surface-muted` for tags     |
| Border           | `border border-border`, `border-t border-border`                      |
| Border radius    | `rounded-xl`, `rounded-md` for inputs/buttons/tags                    |
| Text - primary   | `text-xl font-semibold text-text-primary`, `text-base font-semibold`, `text-sm font-medium text-text-primary` |
| Text - secondary | `text-sm font-medium text-text-secondary`, `text-xs font-semibold uppercase text-text-secondary` |
| Spacing          | `p-8`, `mt-6`, `gap-10`, `pt-10`, `gap-5`, `px-3 py-3`, `px-5 py-4`   |
| Hover state      | `hover:bg-surface-tertiary`, `hover:text-accent-dark`, `hover:bg-accent-dark` |
| Shadow           | `shadow-sm` on card and inputs                                        |
| Accent usage     | `focus:border-accent`, `focus:ring-accent`, `text-accent`, `bg-accent` |

**Pattern notes:**
Profile forms use uppercase 12px labels, tokenized white inputs, section
dividers, and restrained mock tags. The entire Feature 05 form is static; future
save logic should preserve these classes when adding state and validation.

### Feature 06 Profile Save Logic

File: `app/profile/page.tsx`, `components/profile/ProfileAttentionBanner.tsx`, `components/profile/ResumeSection.tsx`, `components/profile/ProfileInformationForm.tsx`
Last updated: 2026-06-18

| Property         | Class |
| ---------------- | ----- |
| Background       | Existing Feature 05 profile card surfaces retained: `bg-surface`, `bg-surface-secondary`, `bg-surface-muted` |
| Border           | Existing profile borders retained: `border border-border`, `border border-dashed border-border-muted`, `border-error/20`, `border-success/20` |
| Border radius    | Existing `rounded-xl`, `rounded-md`, and `rounded-full` treatment retained |
| Text - primary   | Existing profile heading/body classes retained |
| Text - secondary | Existing profile labels/helper text classes retained |
| Spacing          | Existing profile section spacing retained: `p-8`, `gap-8`, `gap-10`, `pt-10`, `gap-5` |
| Hover state      | Existing button hover states retained: `hover:bg-surface-secondary`, `hover:bg-surface-tertiary`, `hover:text-accent-dark`, `hover:bg-accent-dark` |
| Shadow           | Existing `shadow-sm` card and input treatment retained |
| Accent usage     | Existing accent buttons, focus rings, and tokenized completion ring retained |

**Pattern notes:**
Feature 06 did not introduce a new visual language. The static profile UI is
now interactive: chip groups submit as hidden JSON arrays, work experience and
education submit as structured JSON, resume selection uses the existing dashed
drop zone, and save state/error text uses tokenized success/error colors.
The completed profile banner uses a compact dismissible success variant with
the same surface, border, and typography tokens. Work experience date fields
use native date inputs, and responsibilities use the existing input/card pattern
with a small neutral toolbar.
The resume card now includes a secondary View Resume link beside Select Resume
when a saved resume key exists. It reuses the existing secondary button classes
and opens the authenticated PDF view route in a new tab.
The latest refinement moves resume upload out of the main profile form: selected
PDFs autosave immediately, and the card renders a two-file saved resume list
below the upload box. The list uses the same white row, token border, compact
badge, and secondary View button patterns already used across profile UI.

### Feature 07 AI Profile Extraction

File: `components/profile/ResumeSection.tsx`, `components/profile/ProfileInformationForm.tsx`
Last updated: 2026-06-18

**Extract from Resume button** (in ResumeSection footer, visible when `isCurrent` resume exists):
- Primary accent style: `rounded-md border border-accent bg-accent px-5 py-3 text-sm font-semibold leading-5 text-accent-foreground shadow-sm hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60`
- Loading label: "Extracting…"; idle label: "Extract from Resume"
- Error text below description: `text-xs font-medium leading-4 text-error`

**Extraction undo banner** (in Profile Information form section, above heading, visible when `extractedFieldCount > 0`):
- Container: `mb-6 flex flex-col gap-3 rounded-xl border border-accent bg-accent/5 px-5 py-4 sm:flex-row sm:items-center sm:justify-between`
- Text: `text-sm font-medium leading-5 text-text-primary` with `font-semibold` field count
- Undo button: `shrink-0 rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium leading-5 text-text-primary shadow-sm hover:bg-surface-secondary`

**Pattern notes:**
- The Extract button uses the full accent style (`bg-accent` fill) to distinguish it from secondary actions. It only appears when a current resume exists.
- The undo banner uses a subtle `bg-accent/5` tint with an `border-accent` border to signal that extraction is active without competing with the form content.
- Undo is always a secondary button style — never accent — to avoid confusion with save.

### Feature 08 Resume PDF Generation

File: `components/profile/ResumeSection.tsx`, `components/profile/ProfileInformationForm.tsx`
Last updated: 2026-06-18

**Generate Resume from Profile button** (in ResumeSection footer, always visible):
- Primary accent style: `shrink-0 rounded-md border border-accent bg-accent px-5 py-3 text-sm font-semibold leading-5 text-accent-foreground shadow-sm hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60`
- Loading label: "Generating…"; idle label: "Generate Resume from Profile"
- Disabled when `isGenerating`, `isUploading`, or `isExtracting` is true
- Error text in a `<div>` wrapper below the description paragraph: `mt-1 text-xs font-medium leading-4 text-error`

**Generate Document modal** (`components/profile/GenerateModal.tsx`):
- Overlay: `fixed inset-0 z-50 flex items-center justify-center p-4` with backdrop `absolute inset-0 bg-overlay`
- Card: `relative z-10 w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-xl`
- Option button (idle): `flex flex-col gap-1 rounded-lg border border-border bg-surface-secondary px-4 py-4 text-left transition-colors hover:border-accent hover:bg-surface disabled:cursor-not-allowed disabled:opacity-60`
- Badge inside option: `rounded-full border border-accent px-2 py-0.5 text-xs font-semibold leading-4 text-accent`
- Cancel button: `mt-4 w-full rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-medium leading-5 text-text-secondary hover:bg-surface-secondary`

**Success banner** (shown after generation when `generatedResumeKey || generatedCoverLetterKey`):
- Container: `flex flex-col gap-3 rounded-md border border-success bg-success-lightest px-4 py-3 sm:flex-row sm:items-center sm:justify-between`
- Text: `text-sm font-medium leading-5 text-success-foreground` — message adapts to mode (CV only / CV + CL / CL only)
- View links: `inline-flex justify-center rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium leading-5 text-text-primary shadow-sm hover:bg-surface-secondary`
- Save to Library button: `inline-flex justify-center rounded-md border border-accent bg-accent px-4 py-2 text-sm font-semibold leading-5 text-accent-foreground shadow-sm hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60`

**Pattern notes:**
- The Generate button opens a modal (not direct generation). Three modes: CV only, CV + Cover Letter, Cover Letter only.
- The modal overlay uses `bg-overlay` token. Option cards highlight `border-accent hover:bg-surface` on hover.
- The success banner replaces the simple "View PDF" link. It shows "View CV", "View Cover Letter", and "Save to Library" based on what was generated. Save to Library calls `POST /api/resume/save-generated`.
- The generated PDF key (`resumes/{userId}/generated-resume.pdf`) and cover letter key (`resumes/{userId}/generated-cover-letter.pdf`) are both filtered from the savedResumes list by suffix checks in `lib/resume-storage.ts`.
- "Save to Library" copies the generated CV to `{NAME}-{MONTH}-SYS-RESUME.pdf`, updates `profile.resume_pdf_key` to the SYS key, and returns the updated `savedResumes` list (making the SYS file appear as "Current").

### Feature 09 Find Jobs Full UI

File: `app/find-jobs/page.tsx`, `components/find-jobs/SearchControls.tsx`, `components/find-jobs/JobFilters.tsx`, `components/find-jobs/JobsTable.tsx`, `components/find-jobs/JobsPagination.tsx`
Last updated: 2026-06-18

**Page shell**:
- Container: `min-h-screen bg-background text-text-primary`
- Content width/spacing: `mx-auto max-w-[1440px] p-8`, `space-y-6`
- Navbar: existing `AppNavbar` with `activePath="find-jobs"`

**Search controls card**:
- Card: `rounded-xl border border-border bg-surface p-6 shadow-sm`
- Grid: `grid gap-5 lg:grid-cols-[1fr_1fr_auto] lg:items-end`
- Labels: `text-xs font-semibold uppercase leading-4 text-text-secondary`
- Job title input shell: `flex h-11 items-center gap-3 rounded-xl border border-border bg-surface px-4 text-sm font-medium text-text-muted shadow-sm`
- Location input: `h-11 rounded-xl border border-border bg-surface px-4 text-base font-medium leading-6 text-text-primary shadow-sm outline-none placeholder:text-text-muted focus:border-accent focus:ring-1 focus:ring-accent`
- Primary button: `inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-accent px-7 text-base font-medium leading-6 text-accent-foreground shadow-sm hover:bg-accent-dark`
- Success banner: `mt-5 flex items-center gap-3 rounded-md border border-success-light bg-success-lightest px-4 py-3 text-sm font-semibold leading-5 text-success-foreground`

**Filter bar**:
- Bar: `flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 shadow-sm md:flex-row md:items-center md:justify-between`
- Search label: `flex h-11 min-w-0 flex-1 items-center gap-3 text-text-muted`
- Divider: `hidden h-11 w-px bg-border md:block`
- Dropdown buttons: `inline-flex h-11 items-center justify-between gap-5 rounded-md border border-border bg-surface px-4 text-sm font-medium leading-5 text-text-primary shadow-sm hover:bg-surface-secondary`

**Jobs table**:
- Table wrapper: `overflow-hidden rounded-t-xl border-x border-t border-border bg-surface shadow-sm`
- Table: `w-full min-w-[900px] border-collapse text-left`
- Header row: `bg-surface-secondary`, `border-b border-border`
- Header text: `px-8/px-12 py-5 text-xs font-semibold uppercase tracking-normal text-text-secondary`
- Body rows: `border-b border-border last:border-b-0 hover:bg-surface-secondary`
- Company icon: `flex size-10 items-center justify-center rounded-md border border-border bg-surface-secondary text-text-secondary shadow-sm`
- Company text: `text-sm font-semibold leading-5 text-text-primary`
- Role text: `text-sm font-medium leading-5 text-text-dark`
- Salary/date text: `text-sm font-medium leading-5 text-text-secondary`
- Match track: `h-1 w-32 overflow-hidden rounded-full bg-border-light`
- Match fill: `bg-success` for 90+, `bg-info-medium` for 80-89, `bg-warning` below 80; mock widths use explicit classes such as `w-[94%]`, `w-[88%]`, and `w-[72%]`

**Pagination**:
- Footer: `flex flex-col gap-4 rounded-b-xl border border-border bg-surface px-8 py-5 shadow-sm sm:flex-row sm:items-center sm:justify-between`
- Result text: `text-sm font-medium leading-5 text-text-secondary`
- Buttons: `h-10 rounded-md border border-border bg-surface px-4 text-sm font-medium leading-5 text-text-dark shadow-sm hover:bg-surface-secondary`
- Active page: `size-10 rounded-md border border-accent-light bg-accent-muted text-sm font-medium leading-5 text-accent shadow-sm`

**Pattern notes:**
- Feature 09 is static mock UI only. Inputs and dropdowns are visual controls with no search, filter, sort, or pagination behavior until Features 10 and 11.
- The table intentionally mirrors `context/designs/find-jobs.png` and renders the five visible columns from the design: Company, Role, Match Score, Salary Est., Date Found. Mock rows still carry a `source` field for later Feature 11 wiring.
- Inline SVG icons use `currentColor` only and inherit tokenized text colors; no raw hex or raw Tailwind color utilities are used.

### Feature 10 Adzuna Job Discovery

File: `components/find-jobs/SearchControls.tsx`
Last updated: 2026-06-18

**Interactive search form**:
- Card: existing `rounded-xl border border-border bg-surface p-6 shadow-sm`
- Form grid: existing `grid gap-5 lg:grid-cols-[1fr_1fr_auto] lg:items-end`
- Inputs: existing tokenized white controls, with `disabled={isSearching}` and no visual pattern changes
- Primary button: existing `inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-accent px-7 text-base font-medium leading-6 text-accent-foreground shadow-sm hover:bg-accent-dark`, plus `disabled:cursor-not-allowed disabled:opacity-60`
- Success banner: existing `mt-5 flex items-center gap-3 rounded-md border border-success-light bg-success-lightest px-4 py-3 text-sm font-semibold leading-5 text-success-foreground`
- Error banner: `mt-5 rounded-md border border-error/20 bg-surface px-4 py-3 text-sm font-semibold leading-5 text-error`

**Pattern notes:**
- Feature 10 keeps the Feature 09 search card layout and classes, replacing the static success message with conditional live success/error states.
- The jobs table, filter bar, and pagination remain mock/static until Feature 11; no new visual treatment was introduced for those components.
- The location placeholder now references the default South Africa market: `Remote, Cape Town...`.

### Feature 11 Find Jobs Real Data Controls

File: `app/find-jobs/page.tsx`, `components/find-jobs/JobFilters.tsx`, `components/find-jobs/JobsTable.tsx`, `components/find-jobs/JobsPagination.tsx`
Last updated: 2026-06-18

| Property         | Class |
| ---------------- | ----- |
| Background       | Existing page/card surfaces retained: `bg-background`, `bg-surface`, `bg-surface-secondary` |
| Border           | Existing token borders retained: `border border-border`, `border-x border-t border-border`, `border-t border-border` |
| Border radius    | Existing `rounded-xl`, `rounded-t-xl`, `rounded-b-xl`, `rounded-md` treatment retained |
| Text - primary   | `text-sm font-semibold leading-5 text-text-primary`, `text-sm font-medium leading-5 text-text-dark` |
| Text - secondary | `text-sm font-medium leading-5 text-text-secondary`, `text-xs font-medium leading-4 text-text-muted` |
| Spacing          | Existing table/control spacing retained: `p-8`, `p-4`, `px-8 py-5`, `px-12 py-5`, `gap-4`, `gap-3` |
| Hover state      | `hover:bg-surface-secondary` |
| Shadow           | `shadow-sm` |
| Accent usage     | Active page link uses `border-accent-light bg-accent-muted text-accent`; form controls use `focus:border-accent focus:ring-1 focus:ring-accent` |

**Pattern notes:**
- The filter bar keeps the Feature 09 shell but swaps mock dropdown buttons for native `<select>` controls styled to match the existing secondary-button dropdown pattern.
- The jobs table now renders real InsForge rows and an empty state inside the table body. Empty state uses the standard icon tile: `size-10 rounded-md border border-border bg-surface-secondary text-text-secondary shadow-sm`.
- The real-data table includes the Source column. Source badges use `rounded-full bg-surface-secondary px-2 py-0.5 text-xs font-medium leading-4 text-text-secondary`.
- Match score width classes are bucketed in 5-10 point increments so real scores stay tokenized without inline styles.
- Pagination links preserve the Feature 09 footer/button patterns and disable unavailable directions with `pointer-events-none text-text-muted`.
- The "Jobs by Adzuna" credit sits in a small table footer band using `border-t border-border bg-surface px-8 py-3 text-xs font-medium leading-4 text-text-muted`.

### Feature 10 Find Jobs Discovery Table Enhancement

File: `components/find-jobs/SearchControls.tsx`, `components/find-jobs/JobFilters.tsx`, `components/find-jobs/JobsTable.tsx`
Last updated: 2026-06-18

| Property         | Class |
| ---------------- | ----- |
| Table loader     | `px-12 py-12 text-center`, `mx-auto flex max-w-md flex-col items-center gap-3`, `size-10 animate-spin rounded-full border-2 border-border border-t-accent` |
| Empty state      | Existing table empty state retained: `px-12 py-12 text-center`, `mx-auto flex max-w-md flex-col items-center gap-3`, `size-10 rounded-md border border-border bg-surface-secondary text-text-secondary shadow-sm` |
| Reset action     | `inline-flex h-11 items-center justify-center rounded-md border border-border bg-surface px-4 text-sm font-medium leading-5 text-text-primary shadow-sm hover:bg-surface-secondary` |
| Accepted badge   | `ml-3 rounded-full bg-success-lightest px-2 py-0.5 text-xs font-medium leading-4 text-success-foreground` |
| Modal overlay    | `fixed inset-0 z-50 flex items-center justify-center p-4`, backdrop `absolute inset-0 bg-overlay/70` |
| Modal panel      | `relative z-10 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-md border border-border bg-surface p-6 shadow-xl` |
| Modal divider    | `border-b border-border pb-5`, `border-t border-border pt-5` |
| Modal info tile  | `rounded-md border border-border bg-surface-secondary px-4 py-3` |
| Modal secondary action | `inline-flex h-11 items-center justify-center rounded-md border border-border bg-surface px-4 text-sm font-medium leading-5 text-text-primary shadow-sm hover:bg-surface-secondary` |
| Modal primary action | `inline-flex h-11 items-center justify-center rounded-md border border-accent bg-accent px-5 text-sm font-semibold leading-5 text-accent-foreground shadow-sm hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60` |

**Pattern notes:**
- The Find Jobs page now renders no historical rows by default. Results appear only when the URL has a `runId`; Reset removes that state and returns to the empty table.
- Loading is shown inside the table body rather than as a page-level overlay, preserving the table footprint during search.
- Row selection opens an in-page modal instead of navigating to the future job details route. The modal uses the standard overlay plus `rounded-md` panel treatment and keeps action buttons at the bottom after a divider.
- Accepted jobs use the existing success pill treatment and stay visible in the row and modal after the Server Action succeeds.

### Feature 12 Dashboard Accepted Jobs Table

File: `components/dashboard/AcceptedJobsTable.tsx`, `app/dashboard/page.tsx`
Last updated: 2026-06-18

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-background`, `bg-surface`, `bg-surface-secondary` |
| Border           | `border border-border`, `border-b border-border` |
| Border radius    | `rounded-xl` for the table shell, `rounded-md` for icon tiles, controls, and progress panel |
| Text - primary   | `text-base font-semibold leading-6 text-text-primary`, `text-sm font-semibold leading-5 text-text-primary`, `text-sm font-medium leading-5 text-text-dark` |
| Text - secondary | `text-sm font-medium leading-5 text-text-secondary`, `text-xs font-semibold uppercase leading-4 text-text-secondary`, `text-xs font-medium leading-4 text-text-muted` |
| Spacing          | `p-8`, `px-6 py-5`, `px-6 py-4`, `gap-3`, `gap-5`, `space-y-4` |
| Hover state      | `hover:bg-surface-secondary`, `hover:text-accent` |
| Shadow           | `shadow-sm` |
| Accent usage     | Progress fill uses `bg-accent`; View Job uses `border-accent bg-accent text-accent-foreground hover:bg-accent-dark` |

**Pattern notes:**
- Dashboard accepted jobs reuse the Find Jobs table language: white card shell, token border, uppercase 12px headers, row hover, company icon tile, bucketed match bars, and neutral secondary controls.
- Expanded rows stay inside the same table and use a `bg-surface-secondary` progress panel instead of introducing nested cards.
- Feature 12 progress is UI-only: the first stage is highlighted with `text-accent`, the progress fill is `w-1/4 bg-accent`, and future persistent workflow state should preserve this compact row pattern.
- The empty state matches the Find Jobs empty-state tile and adds a secondary `Find Jobs` link.

### Feature 12 Dashboard Job Details Page

File: `app/dashboard/jobs/[id]/page.tsx`
Last updated: 2026-06-18

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-background`, `bg-surface`, `bg-surface-secondary` |
| Border           | `border border-border` |
| Border radius    | `rounded-xl` for page cards, `rounded-md` for buttons, badges, and icon tiles |
| Text - primary   | `text-2xl font-semibold leading-8 text-text-primary`, `text-base font-semibold leading-6 text-text-primary`, `text-sm font-semibold leading-5 text-text-primary` |
| Text - secondary | `text-sm font-medium leading-6 text-text-secondary`, `text-xs font-semibold uppercase leading-4 text-text-secondary`, `text-text-muted` |
| Spacing          | `p-8`, `p-6`, `p-5`, `space-y-6`, `gap-6`, `gap-5`, `mt-4` |
| Hover state      | `hover:bg-surface-secondary`, `hover:bg-accent-dark` |
| Shadow           | `shadow-sm` |
| Accent usage     | Match bar bucket classes retained; Apply Now uses `border-accent bg-accent text-accent-foreground hover:bg-accent-dark`; missing skill badges use `bg-accent-muted text-accent` |

**Pattern notes:**
- The job details route is `/dashboard/jobs/[id]` and uses real accepted job data only.
- The page keeps the standard product card rhythm: header card, four info cards, content cards, and a right column with company research and apply actions.
- Company Research remains an empty-state card for Feature 12. The disabled Research Company button uses muted secondary-button styling until Feature 13 wires the agent.

### Feature 14 Dashboard Page Full UI

File: `app/dashboard/page.tsx`, `components/dashboard/DashboardStats.tsx`, `components/dashboard/ManualJobInput.tsx`, `components/dashboard/AcceptedJobsTable.tsx`, `components/dashboard/DashboardCharts.tsx`, `components/dashboard/RecentActivityCard.tsx`
Last updated: 2026-06-18

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-background`, `bg-surface`, `bg-surface-secondary` |
| Border           | `border border-border`, `border-b border-border` |
| Border radius    | `rounded-xl` for dashboard cards/table shell, `rounded-md` for controls, icon tiles, bars, and action buttons |
| Text - primary   | `text-base font-semibold leading-6 text-text-primary`, `text-sm font-semibold leading-5 text-text-primary`, `text-3xl font-semibold leading-9 text-text-primary` |
| Text - secondary | `text-sm font-medium leading-5 text-text-secondary`, `text-xs font-semibold uppercase leading-4 text-text-secondary`, `text-xs font-medium leading-4 text-text-muted` |
| Spacing          | `p-8`, `p-6`, `px-6 py-5`, `px-6 py-4`, `gap-4`, `gap-5`, `gap-6`, `space-y-6` |
| Hover state      | `hover:bg-surface-secondary`, `hover:bg-accent-dark` |
| Shadow           | `shadow-sm` |
| Accent usage     | Primary actions use `border-accent bg-accent text-accent-foreground`; chart bars use `bg-accent`; active/interviewing status uses `bg-accent-muted text-accent` |

**Pattern notes:**
- Dashboard cards use the standard white surface/card rhythm with token borders and `rounded-xl`; chart bars and table controls stay inside those cards rather than introducing nested cards.
- The accepted-jobs tracker is now the dashboard's primary section. It keeps Find Jobs table patterns: uppercase 12px headers, token row borders, row hover, company icon tile, bucketed match score bars, and neutral native selects.
- Pipeline status labels are editable through a compact native select beside a status badge. Badge colors use success/info/accent/surface tokens only.
- The manual job-post input is a visual shell for Feature 14 and uses the normal input and primary button patterns. It has no persistence until a later feature defines manual imports.
- Recent activity dots use token color fills inside a `bg-surface-secondary` ring, matching the compact activity style already used on dashboard surfaces.

### Feature 15 Dashboard Stats Real Data

File: `components/dashboard/DashboardStats.tsx`, `app/dashboard/page.tsx`
Last updated: 2026-06-18

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-surface` |
| Border           | `border border-border` |
| Border radius    | `rounded-xl` |
| Text - primary   | `text-3xl font-semibold leading-9 text-text-primary` |
| Text - secondary | `text-sm font-medium leading-5 text-text-secondary`, `text-xs font-medium leading-4 text-text-muted` |
| Spacing          | `p-6`, `gap-4`, `mt-2`, `mt-3` |
| Hover state      | none |
| Shadow           | `shadow-sm` |
| Accent usage     | `bg-success-lightest text-success-darker` for the live badge |

**Pattern notes:**
- Stats now receive live dashboard metrics from `getDashboardStats()` instead of mock cards. Keep the white card shell and compact "Live" badge treatment for any future stat-card additions.
- Applications sent is derived from application stages `applied`, `interviewing`, and `closed`, matching the pipeline labels used by the accepted-jobs table.

### Feature 16 Accepted Jobs Table Real Data

File: `components/dashboard/AcceptedJobsTable.tsx`, `components/dashboard/ApplicationStatusCard.tsx`, `components/dashboard/ManualJobInput.tsx`, `actions/jobs.ts`, `lib/dashboard-jobs.ts`
Last updated: 2026-06-18

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-surface`, `bg-surface-secondary` |
| Border           | `border border-border`, `border-b border-border`, `border border-accent` |
| Border radius    | `rounded-xl` for shells, `rounded-md` for controls/actions, `rounded-full` for badges |
| Text - primary   | `text-base font-semibold leading-6 text-text-primary`, `text-sm font-semibold leading-5 text-text-primary`, `text-sm font-medium leading-5 text-text-dark` |
| Text - secondary | `text-sm font-medium leading-5 text-text-secondary`, `text-xs font-medium leading-4 text-text-muted` |
| Spacing          | `p-6`, `px-6 py-5`, `px-6 py-4`, `px-6 py-12`, `gap-3`, `gap-5` |
| Hover state      | `hover:bg-surface-secondary`, `hover:bg-accent-dark` |
| Shadow           | `shadow-sm` |
| Accent usage     | Primary add/view actions use `border-accent bg-accent text-accent-foreground`; active/interviewing statuses use `bg-accent-muted text-accent` |

**Pattern notes:**
- Accepted jobs are scoped to the current user and rendered from InsForge rows where `status = 'accepted'`.
- The dashboard table is intentionally minimal: columns are Company, Role, Match Score, Status, and Actions. It has no table-level dropdowns, no inline status editor, and no research/docs/date columns.
- The status column is a read-only badge in the dashboard table. Status changes live in `ApplicationStatusCard` on `/dashboard/jobs/[id]`, using a compact native select beside a status badge and persisting through `updateApplicationStage`.
- Manual URL import uses the existing input-card pattern with a primary accent submit button, pending disabled state, tokenized error text, and a success message below the controls.
- Research, docs, dates, and application actions belong on the full job details page so the dashboard remains a scan-first pipeline overview.

### Feature 17 Recent Activity Real Data

File: `components/dashboard/RecentActivityCard.tsx`, `app/dashboard/page.tsx`, `lib/dashboard-jobs.ts`
Last updated: 2026-06-18

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-surface`, `bg-surface-secondary` |
| Border           | `border border-border` |
| Border radius    | `rounded-xl` for the card, `rounded-md` for the empty state, `rounded-full` for activity dots |
| Text - primary   | `text-base font-semibold leading-6 text-text-primary`, `text-sm font-medium leading-5 text-text-primary` |
| Text - secondary | `text-xs font-medium leading-4 text-text-muted`, `text-sm font-medium leading-5 text-text-secondary` |
| Spacing          | `p-6`, `mt-5`, `space-y-4`, `gap-3`, `px-4 py-5` |
| Hover state      | none |
| Shadow           | `shadow-sm` |
| Accent usage     | none; activity dots use `bg-info`, `bg-success`, and `bg-warning` |

**Pattern notes:**
- Recent activity now renders real current-user activity entries from completed searches, accepted jobs, company research completions, and application-stage changes.
- Activity dots retain the compact dashboard pattern: a `size-4` `bg-surface-secondary` ring with a `size-2` token-colored inner dot.
- The empty state stays inside the same card using `rounded-md border border-border bg-surface-secondary px-4 py-5`, with no CTA so it does not compete with the primary Find Jobs and manual URL actions.

### Feature 18 Analytics Charts Real Data

File: `components/dashboard/DashboardCharts.tsx`, `app/dashboard/page.tsx`, `lib/dashboard-jobs.ts`
Last updated: 2026-06-18

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-surface`, `bg-surface-secondary` |
| Border           | `border border-border` |
| Border radius    | `rounded-xl` for chart cards, `rounded-md` for empty states |
| Text - primary   | `text-base font-semibold leading-6 text-text-primary` |
| Text - secondary | `text-sm font-medium leading-5 text-text-secondary`, `text-xs font-medium leading-4 text-text-muted` |
| Spacing          | `grid gap-6 lg:grid-cols-2`, `p-6`, `mt-8 h-56`, `px-4 py-10` |
| Hover state      | none |
| Shadow           | `shadow-sm` |
| Accent usage     | Pipeline bars use `var(--color-accent)`; match distribution bars use `var(--color-warning)`, `var(--color-info-medium)`, and `var(--color-success)` |

**Pattern notes:**
- Chart data is derived server-side from current-user accepted jobs and passed into the Recharts client component as serializable arrays.
- Recharts lives only in `DashboardCharts.tsx`; dashboard page and data helpers remain Server Component/server-safe.
- Empty chart states use the same card-contained `rounded-md border border-border bg-surface-secondary` treatment as recent activity.
- Chart colors use CSS variable tokens in Recharts props instead of hardcoded hex values or raw Tailwind color classes.
