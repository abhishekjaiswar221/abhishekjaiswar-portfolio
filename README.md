# abhishekjaiswar.com

Personal site (the "Field Notebook") and the admin app that manages its content. Turborepo + pnpm workspaces.

## Layout

```
apps/
  web/      public site, Next.js 16 + Tailwind 4 (port 3000)
  admin/    content manager, Next.js 16 (port 3001)
packages/
  typescript-config/   shared tsconfig presets
  eslint-config/       shared ESLint flat config (next + prettier)
design/     static Field Notebook design, the spec for the web app
```

## Scripts

Run from the repo root:

| Command                        | What it does                   |
| ------------------------------ | ------------------------------ |
| `pnpm dev`                     | run web and admin together     |
| `pnpm dev:web` / `dev:admin`   | run one app                    |
| `pnpm build`                   | build all apps                 |
| `pnpm lint`                    | ESLint in every package        |
| `pnpm typecheck`               | `next typegen && tsc --noEmit` |
| `pnpm format` / `format:check` | Prettier                       |

## Conventions

- Conventional Commits, checked by commitlint on `commit-msg`.
- `pre-commit` runs lint-staged, `pre-push` runs the typecheck.
- Node >= 20.9, pnpm 10.
