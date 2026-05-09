# TileMistri Partner

A premium Android partner app for Indian tile workers (mistrís) to find jobs, track earnings, and manage their professional profile — built with modern startup branding similar to Ola/Uber Partner apps.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Mobile: Expo (React Native) with Expo Router

## Where things live

- Mobile app: `artifacts/tilemistri-partner/`
- App screens: `artifacts/tilemistri-partner/app/`
  - `login.tsx` — OTP login screen with mascot logo
  - `(tabs)/home.tsx` — dashboard with stats, active/nearby jobs
  - `(tabs)/jobs.tsx` — job search with filter/sort
  - `(tabs)/earnings.tsx` — payment history and withdrawal
  - `(tabs)/profile.tsx` — partner profile and settings
  - `job/[id].tsx` — job detail with accept/complete actions
- App state: `artifacts/tilemistri-partner/context/AppContext.tsx`
- Brand colors: `artifacts/tilemistri-partner/constants/colors.ts`
- Mascot logo: `attached_assets/generated_images/tilemistri_mascot_logo.png`
- API spec: `lib/api-spec/openapi.yaml`

## Architecture decisions

- Frontend-only for first build: all data uses AsyncStorage + mock data (no backend needed yet)
- Deep Royal Blue (#0A2A8B) as primary background to match premium Indian startup feel
- Bright Orange (#FF8A00) as primary CTA color — matches TileMistri brand
- Golden Yellow (#FFC107) for earnings/financial highlights
- Expo Router file-based routing with tab + stack navigation
- AppContext provides global state (jobs, profile, auth, earnings)

## Product

TileMistri Partner is a professional mobile app for tile mistrís (tile-fitting craftsmen) in India. Partners can:
- Log in via OTP authentication
- Browse and accept nearby tile-fitting jobs
- Track active jobs and their progress
- View earnings history, pending payments, and withdrawal status
- Manage professional profile with specializations, ratings, and experience

## User preferences

- Premium modern Indian startup branding (like Ola/Uber Partner)
- Deep Royal Blue (#0A2A8B), Bright Orange (#FF8A00), Golden Yellow (#FFC107)
- 3D cartoon mascot: Indian tile worker with yellow helmet, blue uniform

## Gotchas

- Expo apps need `restart_workflow` tool — never `npx expo start`
- Web preview safe area insets differ from native — trust Expo Go for layout

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
