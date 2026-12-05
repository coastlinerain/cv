# AGENTS.md — Portfolio Project Conventions

This file documents the conventions, workflow, and standards for agents working on this portfolio project.

---

## Project Overview

**Goal:** Professional portfolio with a 1990s Mac OS 8 Platinum aesthetic, deployed free on Netlify.
**Stack:** Astro 5 (static) + React 18 islands + hand-built Platinum components + Tailwind CSS + WebGL
**Deploy:** Netlify (Forms, Analytics, CDN, custom domain)

---

## Specification Nomenclature

### Design Specs Location

```
docs/specs/YYYY-MM-DD-<topic>-design.md
```

### Naming Convention

- **Date:** ISO 8601 (YYYY-MM-DD) — when spec was approved
- **Topic:** kebab-case, descriptive (e.g., `astro-portfolio`, `cli-easter-egg`, `shader-hero`)
- **Suffix:** `-design.md`

### Example

```
docs/specs/2026-12-02-astro-portfolio-design.md
```

### Spec Structure (Required Sections)

Every design spec must include:

1. **Intent & Why** — problem statement, goals
2. **Goals / Non-Goals / Anti-Goals** — explicit boundaries
3. **Approaches Considered** — table with trade-offs and decision
4. **Constraints** — hard limits (budget, perf, tech)
5. **Architecture** — tech stack, project structure, data models
6. **Visual Design System** — colors, typography, spacing, tokens
7. **Key Features Specification** — detailed component behavior
8. **Performance Budget** — metrics + strategy
9. **Deploy Configuration** — Netlify/hosting specifics
10. **Future Extensibility** — hooks for planned features
11. **Implementation Phases** — scoped, estimated
12. **Acceptance Criteria** — checkbox list for verification
13. **Open Questions** — resolved decisions reference

---

## Workflow (Mandatory Order)

### 1. Brainstorming (Skill: `brainstorming`)

- Understand what user wants and why
- Ask open questions until intent is clear
- **Output:** Shared understanding of problem space

### 2. Grilling (Skill: `grilling`)

- Relentless decision-tree questioning
- Every design decision = interactive multiple-choice prompt
- Frontier-based: ask all currently-unblocked questions per round
- **Output:** Every branch of design tree visited, nothing assumed

### 3. Design Doc (Skill: `writing-plans` prerequisite)

- Write spec to `docs/specs/YYYY-MM-DD-<topic>-design.md`
- Human **must approve** before any implementation
- **Gate:** No code written until spec approved

### 4. Implementation Plan (Skill: `writing-plans`)

- Break spec into ordered, atomic tasks
- Each task: clear scope, dependencies, acceptance criteria
- **Output:** `docs/plans/YYYY-MM-DD-<topic>-plan.md`

### 5. Implementation

- Execute plan tasks in order
- Verify each task against acceptance criteria
- **Verification before completion** (Skill: `verification-before-completion`)

### 6. Review (Skill: `code-review` or `requesting-code-review`)

- Standards review + Spec review
- Fix issues before merge/deploy

---

## Decision Log (This Project)

| Decision           | Value                                                  | Recorded In |
| ------------------ | ------------------------------------------------------ | ----------- |
| Framework          | Astro static + React islands                           | Spec        |
| UI Library         | Hand-built Workbench components (zero-JS Astro)        | Spec        |
| Animation          | One window entrance + hover/focus feedback             | Spec        |
| Content            | MDX + Astro Collections (minimal schema)               | Spec        |
| Hero Visual        | Static copper-bar desktop (no WebGL)                   | Spec        |
| Aesthetic          | 1990s Amiga Workbench                                  | Spec        |
| Fonts              | Departure Mono (22/33px display) + IBM Plex Sans/Mono  | Spec        |
| Colors             | Workbench `#0B4FA8` desktop, `#FFFFFF` paper, `#E8750A` amber (decor only) | Spec |
| CLI Easter Egg     | Full filesystem metaphor (8 commands)                  | Spec        |
| Secret Page        | Konami code → `/secret` route                          | Spec        |
| Console Easter Egg | ASCII art + redirect (user-authored)                   | Spec        |
| Contact            | Menu-bar `mailto:` link (no form)                      | Spec        |
| Now page           | `/now` snapshot; Now replaces Contact in the rail      | Spec        |
| Window drag        | Titlebar drag, desktop only, resets on navigation      | Spec        |
| Package manager    | Bun 1.4.4, `bun.lock` committed, npm lock removed      | `netlify.toml` |
| Images             | Astro Assets + Sharp                                   | Spec        |
| SEO                | Minimal (title, desc, OG, sitemap)                     | Spec        |
| Analytics          | Plausible/Umami self-hosted                            | Spec        |
| 404                | ASCII art + `cd ..`                                    | Spec        |
| Perf Budget        | LCP<2.5s, TBT<200ms, JS<85kB gz                         | Spec        |
| Deploy             | Netlify                                                | Spec        |
| Future 3D          | Separate `/illustrator` subdomain                      | Spec        |

---

## Code Conventions

### TypeScript

- **Strict mode:** `tsconfig.json` → `"strict": true`
- **No `any`** — use `unknown` + type guards
- **Zod schemas** for all external data (content, forms, APIs)
- **Path aliases:** `@/*` → `src/*`

### Astro

- **Components:** `.astro` for zero-JS, `.tsx` for islands
- **Islands:** Explicit hydration directive (`client:load`, `client:visible`, `client:idle`)
- **Content Collections:** Define schema in `src/content/<name>/config.ts`
- **Layouts:** Single `Base.astro` for HTML shell, SEO, fonts

### React Islands

- **Props interface:** Explicit, exported
- **Framer Motion:** Import from `framer-motion` (not `@astrojs/react` wrapper)
- **Tree-shaking:** Import only used components from `lucide-react`, `@radix-ui/*`
- **No `useEffect` for animations** — use Framer Motion variants

### Styling (Tailwind + CSS Variables)

- **Design tokens:** CSS custom properties in `src/styles/global.css`, mirrored in `src/lib/theme.ts`
- **Tailwind config:** Extend theme with tokens (colors, spacing, fonts, radius)
- **No arbitrary values** — use design tokens or Tailwind scale
- **Light only** — `color-scheme: light`; there is no dark theme
- **Zero radius, no blur, no gradients** except the copper-bar desktop texture
- **`forced-colors` media query** for high-contrast accessibility

### Desktop Texture

- **Location:** `src/styles/global.css` (`.shell` background)
- **Effect:** static 14px + 2px repeating gradient in `--desktop` / `--desktop-band`
- **No WebGL, no canvas, no animation** — the only gradient in the design
- **Contrast:** ~1.08:1, a texture rather than a pattern

---

## File Organization Rules

```
src/
├── components/
│   ├── islands/     # React .tsx files with hydration directives
│   └── ui/          # Astro .astro files (zero-JS, shadcn ports)
├── content/
│   └── projects/    # MDX files + config.ts (Zod schema)
├── layouts/
│   └── Base.astro   # Single layout
├── pages/           # File-based routing (.astro)
├── styles/
│   ├── global.css   # Design tokens, reset, shell + window chrome
│   └── fonts.css    # Vendored Departure Mono @font-face
├── lib/             # Pure TS utilities (no Astro/React deps)
│   ├── cli/
│   ├── konami.ts
│   ├── resume.ts
│   ├── theme.ts
│   └── utils.ts
├── config.ts        # Astro config (exported for tooling)
└── env.d.ts         # Type declarations
```

### Naming

- **Components:** PascalCase (`Hero.tsx`, `Button.astro`)
- **Pages:** kebab-case (`[slug].astro`, `secret.astro`)
- **Utilities:** camelCase (`cli/commands.ts`, `formatDate.ts`)
- **Styles:** kebab-case (`global.css`, `fonts.css`)
- **Content:** kebab-case (`project-name.mdx`)

---

## Performance Standards

| Metric   | Target  | Enforcement                     |
| -------- | ------- | ------------------------------- |
| LCP      | < 2.5s  | Lighthouse CI                   |
| TBT      | < 200ms | Lighthouse CI                   |
| CLS      | < 0.1   | Lighthouse CI                   |
| JS (gz)  | < 85kB  | `gzip-size dist/**/*.js` in CI   |
| CSS (gz) | < 15kB  | `gzip-size dist/**/*.css` in CI  |
| Fonts    | ≤ 90kB raw | `scripts/sizecheck.mjs`         |

### Islands Hydration Rules

- **Clock:** `client:idle` (`Clock` in the screen bar)
- **Below fold:** `client:visible` (`TerminalCLI`)
- **Never:** `client:only` — defeats Astro's partial hydration

---

## Accessibility Standards

- **WCAG AA minimum** — contrast ratios verified
- **`forced-colors: active`** — all color info has non-color indicator
- **`prefers-reduced-motion`** — animations disabled via media query
- **Semantic HTML** — proper heading hierarchy, landmarks
- **Focus visible** — custom focus rings (Tailwind `focus-visible:ring`)
- **ARIA** — only where native HTML insufficient
- **Keyboard navigation** — all interactive elements reachable

---

## Git Conventions

### Branches

- `main` — production deploy
- `feature/<topic>` — implementation branches
- `fix/<issue>` — bug fixes

### Commits

- **Conventional Commits:** `type(scope): description`
- **Types:** `feat`, `fix`, `docs`, `refactor`, `perf`, `test`, `chore`
- **Scope:** component/page/feature (e.g., `feat(hero): add shader uniforms`)

### Pre-commit (Husky + lint-staged)

- `prettier` — format
- `eslint` — lint
- `tsc --noEmit` — type check
- `astro check` — Astro validation

---

## Deploy Pipeline

### Netlify Configuration

- **Build command:** `bun install --frozen-lockfile && bun run build && bun run sizecheck`
- **Publish directory:** `dist`
- **Runtime:** Bun 1.4.4 (`BUN_VERSION` in `netlify.toml`, `packageManager` in `package.json`); Node 20.19 for build tooling (`.nvmrc`)
- **Forms:** Enabled via `netlify` attribute on `<form>`
- **Headers:** Security headers in `netlify.toml`
- **Redirects:** SPA fallback not needed (static)

### Environment Variables

| Variable             | Purpose            | Required |
| -------------------- | ------------------ | -------- |
| `PLAUSIBLE_DOMAIN`   | Analytics domain   | No (dev) |
| `PLAUSIBLE_API_HOST` | Analytics endpoint | No (dev) |

---

## Testing Strategy

### Unit / Component

- **Vitest** for pure TS utilities (`lib/`)
- **React Testing Library** for island components
- **Astro test utilities** for page rendering

### E2E

- **Playwright** — critical paths (CLI, navigation, form submit)
- **Lighthouse CI** — perf budget enforcement

### Visual Regression

- **Chromatic** or **Playwright screenshots** — key pages

---

## Documentation Standards

### Code Comments

- **JSDoc** for exported functions/types in `lib/`
- **Component props** — TypeScript interfaces self-document
- **Complex algorithms** — inline comments for shader, CLI parser

### README.md

- Project overview
- Quick start (`bun install && bun run dev`)
- Deploy instructions
- Custom domain setup
- Adding projects (content guide)

### CHANGELOG.md

- Keep a changelog (conventional commits → auto-generate)

---

## Agent Instructions

### When Starting Work

1. **Read this AGENTS.md** — understand conventions
2. **Read latest spec** in `docs/specs/` — understand current design
3. **Check for plan** in `docs/plans/` — understand implementation order
4. **Verify environment** — `bun -v`, `astro --version`

### Before Writing Code

- Confirm task matches plan
- Check existing patterns in codebase
- Use established utilities (`lib/utils.ts`, design tokens)

### Before Claiming Complete

- Run `bun run build` — no errors
- Run `bun run preview` — manual smoke test
- Verify against task acceptance criteria
- Check perf budget (if applicable)

### When Uncertain

- **Check spec first** — decisions are recorded there
- **Check AGENTS.md** — conventions are recorded here
- **Ask** — don't assume; the design tree was thoroughly grilled

---

## Reference Files

| File                                              | Purpose                  |
| ------------------------------------------------- | ------------------------ |
| `docs/specs/2026-12-02-astro-portfolio-design.md` | Master design spec       |
| `astro.config.mjs`                                | Astro configuration      |
| `tailwind.config.mjs`                             | Tailwind theme extension |
| `tsconfig.json`                                   | TypeScript strict config |
| `netlify.toml`                                    | Netlify deploy config    |
| `package.json`                                    | Scripts, dependencies    |
| `src/styles/global.css`                           | Design tokens + chrome   |
| `docs/specs/2026-12-04-workbench-reskin-design.md` | Current design spec      |
| `docs/plans/2026-12-04-workbench-reskin-plan.md`  | Current implementation   |
| `src/content.config.ts`                           | Project Zod schema       |
| `docs/specs/2026-12-05-now-page-design.md`        | Now page design          |

---

**Last Updated:** 2026-12-05
**Next Review:** After the Workbench reskin is deployed
