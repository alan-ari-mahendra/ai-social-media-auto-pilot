repo: alan-ari-mahendra/ai-social-media-auto-pilot
branch: master

## Last sync
date: 2026-08-05T03:32:37Z

### Updated in this project
- Recreated all existing screens (landing, auth, dashboard, drafts) from source.
- Added "BufferAI Dashboard" — new Modern Canvas design for the same feature set.
- New shell: collapsible sidebar nav + top bar with active-brand indicator.
- New screens: publishing modal with live n8n execution log, brand profile form, content history table.

## Screen map
| Project screen | Repo files |
| --- | --- |
| Current UI (Recreation) — Landing | src/app/page.tsx, src/app/layout.tsx, src/app/globals.css |
| Current UI (Recreation) — Sign in / Create account | src/app/(auth)/layout.tsx, src/app/(auth)/login/page.tsx, src/app/(auth)/register/page.tsx, src/components/ui/card.tsx, src/components/ui/input.tsx, src/components/ui/label.tsx, src/components/ui/button.tsx |
| Current UI (Recreation) — Dashboard brand profile | src/app/dashboard/page.tsx, src/components/dashboard-client.tsx, src/components/brand-profile-form.tsx, src/components/ui/textarea.tsx |
| Current UI (Recreation) — Generator (empty / loading / results) | src/components/draft-generator.tsx, src/components/ui/skeleton.tsx, src/components/ui/badge.tsx |
| Current UI (Recreation) — Generated Drafts + dialog | src/app/dashboard/drafts/page.tsx, src/components/drafts-list.tsx, src/components/ui/dialog.tsx |
| BufferAI Dashboard — Content Generator | src/components/draft-generator.tsx, src/app/actions/drafts.ts |
| BufferAI Dashboard — Publish modal | src/components/ui/dialog.tsx, src/app/actions/drafts.ts |
| BufferAI Dashboard — Brand Profile | src/components/brand-profile-form.tsx, src/lib/schema.ts |
| BufferAI Dashboard — Content History | src/components/drafts-list.tsx, src/lib/schema.ts |
| BufferAI Dashboard — Auth | src/app/(auth)/login/page.tsx, src/app/(auth)/register/page.tsx |
