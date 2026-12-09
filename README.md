# Lucra Brand Portal Boilerplate

A minimal, strictly-typed Next.js starter for brands and operators running their own management UI on top of [`@lucra/sdk`](https://www.onlucra.com/docs/sdk) while creators stay on Lucra.

## Stack

- **Next.js 16** (App Router, React 19, typed routes, CSP `frame-src` preconfigured)
- **TypeScript 5.9** (maximum strictness: `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `noPropertyAccessFromIndexSignature`)
- **Lucra SDK** (`@lucra/sdk` server client + `@lucra/sdk/react` brand embeds)
- **PostgreSQL + Drizzle ORM** (`postgres`, deterministic SQL migrations in `drizzle/`)
- **Better Auth** (Drizzle adapter, email/password, Next.js cookies plugin)
- **Zod v4** (runtime env validation + shared request/form schemas)
- **Tailwind CSS v4 + Relative Design** (`@relative/design` icons and typefaces)
- **oxlint (`--type-aware`) + oxfmt**

## Quickstart

```bash
# 1. Install dependencies
pnpm install

# 2. Copy env template and fill in LUCRA_API_KEY + BETTER_AUTH_SECRET
cp .env.example .env

# 3. Start local Postgres (optional if using Neon/Supabase/etc.)
docker compose up -d

# 4. Run Drizzle migrations
pnpm db:migrate

# 5. Start the dev server
pnpm dev
```

### Allow Embed Origins in Lucra

In **Lucra Settings → Developer → API keys and webhooks**, open your API key and add your app origin(s) under **Embed origins**:

- Local dev: `http://localhost:3000`
- Production: `https://app.yourdomain.com`

Without this allowlist, Lucra will reject embedded client secrets from the browser.

## White-Labeling

Edit [`src/config/brand.ts`](src/config/brand.ts) to set your brand name, tagline, accent color, border radius, and theme. The `appearance` object is passed straight to `@lucra/sdk/react` so embedded Lucra modules match your host UI.

## Project Layout

```text
drizzle/                        # Generated SQL migrations
src/
├── app/
│   ├── (auth)/                 # Sign-in & sign-up pages
│   ├── (dashboard)/dashboard/  # Brand overview + onboarding, programs, payments, ads, messages
│   └── api/
│       ├── auth/[...all]/      # Better Auth handler
│       ├── health/             # Healthcheck
│       └── lucra/
│           ├── embed/          # Mints single-use + renewable brand client secrets
│           ├── workspace/      # Creates or links a Lucra brand (acct_…)
│           └── webhooks/       # Idempotent Lucra webhook receiver stub
├── components/
│   ├── auth/                   # Auth forms & sign-out
│   ├── layout/                 # Dashboard shell & sidebar
│   ├── lucra/                  # Client embed wrapper & workspace setup form
│   └── ui/                     # Minimal UI primitives + @relative/design icon re-exports
├── config/brand.ts             # Single-file branding + Lucra embed appearance
├── db/                         # Drizzle client & domain schemas (auth, lucra)
├── lib/
│   ├── auth/                   # Better Auth server/client helpers
│   ├── lucra/                  # SDK client, workspace provisioning, module config, errors
│   ├── http.ts                 # Uniform JSON envelope & Zod request parsing
│   └── utils.ts                # cn() and money formatting
├── validations/                # Zod schemas (auth, lucra)
├── env.ts                      # Fail-fast Zod server env validation
└── proxy.ts                    # Lightweight auth redirect guard
```

## Scripts

| Command            | Description                                                 |
| :----------------- | :---------------------------------------------------------- |
| `pnpm dev`         | Run Next.js dev server (Turbopack)                          |
| `pnpm build`       | Production build                                            |
| `pnpm check`       | Run `typecheck`, `oxlint --type-aware`, and `oxfmt --check` |
| `pnpm format`      | Format codebase with `oxfmt`                                |
| `pnpm db:generate` | Generate a Drizzle SQL migration from schema changes        |
| `pnpm db:migrate`  | Apply pending migrations to `DATABASE_URL`                  |
| `pnpm db:push`     | Push schema directly (quick local prototyping)              |
| `pnpm db:studio`   | Open Drizzle Studio                                         |
