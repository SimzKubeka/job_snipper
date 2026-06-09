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
