# Florida 2-20 Exam Prep App

This is an existing Vite + React + TypeScript + Tailwind PWA for Florida 2-20 General Lines insurance exam prep.

## Current status

- App is functional and QA-passed.
- Full 400-question bank is integrated.
- Question bank is stored at `public/data/questionBank.json`.
- The runtime loader validates and loads the 400-question bank.
- Seed/demo questions are fallback only.
- PWA service worker caches `/data/questionBank.json`.
- User progress is stored locally in browser storage.
- Progress does not sync across devices unless exported/imported.

## Important commands

```bash
npm run validate:questions
npm run build
npm run lint
npm run dev