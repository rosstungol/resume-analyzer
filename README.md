# Resume Analyzer

**What's Wrong With Your Resume.**

Paste your resume. Tell us the job. Get a list of fixes. That's it.

**Live Demo:** [Resmyze](https://resmyze.pages.dev/)

## What We Check

- **ATS** — does it survive the filter, or does it not exist?
- **Tone** — does it sound like you, or like a LinkedIn bio?
- **Content** — evidence, or filler?
- **Structure** — flow, or a wall of text?
- **Match** — this job, or a different one?

## How It Works

1. **The job.** Paste the title and description. We use it as the yardstick.
2. **Your resume.** PDF, one file.
3. **The verdict.** Overall score plus line-by-line fixes.

## Notes

- Demo project.
- AI-generated. Guidance, not gospel.

## Tech Stack

| Layer                     | Technology                                          |
| ------------------------- | --------------------------------------------------- |
| Framework                 | React 19 + React Router 7 + TypeScript              |
| Backend                   | Puter.js                                            |
| State                     | Zustand                                             |
| Styling                   | Tailwind v4                                         |
| Build                     | Vite+ (Vite 8.3.4 via @voidzero-dev/vite-plus-core) |
| Package manager / runtime | Bun                                                 |
| Linter / Formatter        | Vite+ (oxfmt / oxlint via `vp`)                     |

## Commands

This project uses [Vite+](https://viteplus.dev) (`vp`) as its unified toolchain and [Bun](https://bun.sh) as its package manager.

| Command             | Purpose                                                 |
| ------------------- | ------------------------------------------------------- |
| `bun i`             | Install dependencies.                                   |
| `bun run dev`       | Start dev server.                                       |
| `bun run build`     | Build for production.                                   |
| `bun run typecheck` | Run React Router typegen and TypeScript check.          |
| `bun run lint`      | Lint with oxlint.                                       |
| `bun run format`    | Format code with oxfmt.                                 |
| `bun run check`     | Run Vite+ checks (format/lint/typecheck as configured). |
