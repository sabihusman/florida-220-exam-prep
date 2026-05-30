# Question Bank Import Report

Date: 2026-05-30

## Source Files

- `C:\Users\sabih\Downloads\florida-220-question-bank.json`
- `C:\Users\sabih\Downloads\florida-220-question-bank-summary.json`
- `C:\Users\sabih\Downloads\florida-220-question-bank-notes.md`

## Import Summary

- Imported the 400-question bank into `public/data/questionBank.json`.
- The app now runtime-loads the 400-question bank as the default question source instead of bundling it into the main JavaScript chunk.
- The previous seed/demo bank remains only as a fallback if the runtime bank cannot be loaded.
- Existing local progress states with fewer default questions are migrated to the 400-question bank on load.
- Question content was not rewritten or regenerated.

## Schema Validation

- Total questions: 400
- Records using `cognitiveSkill`: 400
- Records using `cognitiveLevel`: 0
- Duplicate question IDs: 0
- Duplicate question stems: 0
- Invalid section IDs: 0
- Invalid difficulty values: 0
- Invalid cognitive skill values: 0
- Missing A-D choices: 0
- Missing A-D wrong-answer explanations: 0

## Section Counts

| Section ID | Expected | Actual |
|---|---:|---:|
| GL-PROP-POLICIES | 56 | 56 |
| GL-PROP-CONCEPTS | 38 | 38 |
| GL-PROP-PROVISIONS | 32 | 32 |
| GL-CAS-POLICIES | 60 | 60 |
| GL-CAS-CONCEPTS | 38 | 38 |
| GL-CAS-PROVISIONS | 32 | 32 |
| GL-STATUTES-ALL | 60 | 60 |
| GL-STATUTES-GENERAL | 60 | 60 |
| GL-STATUTES-HEALTH | 24 | 24 |

## App Integration

- Added `npm run validate:questions`.
- Added `scripts/validate-questions.mjs` for schema and distribution checks.
- Updated local persistence so the full bundled bank replaces the tiny demo bank for default installs and old demo-sized saved states.
- Updated mock blueprint selection so scored and pretest questions do not duplicate within a full 175-question mock when the full bank is available.
- Added final-position conflict resolution so completed mock history avoids placing the same question in the same final position across later mocks when possible.

## Performance Cleanup

- Moved the full question bank from the Vite source graph to `public/data/questionBank.json`.
- Updated app startup to fetch and validate the runtime bank asynchronously.
- Added a lightweight loading screen while a first-time install loads the runtime bank.
- Added a fallback notice if the runtime bank is unavailable and the app must use the demo seed bank.
- Preserved the existing localStorage behavior where a saved/imported bank with at least as many questions as the default bank remains the active bank.
- Added `/data/questionBank.json` to the service worker cache list so the runtime bank is available offline after the production PWA has installed.

## Runtime QA

Live browser QA passed 73 checks with 0 failures.

Validated:

- Dashboard loads with 400 questions.
- Practice by Section displays target section counts.
- Question Bank route and filters show 400-question totals.
- Five mock exams generate successfully.
- Each mock exam has 175 total questions, 160 scored questions, 15 hidden pretest questions, and a 3-hour timer.
- Each mock exam preserves scored and pretest section weights.
- Mock exams do not show the demo-bank warning.
- No duplicate question IDs appear inside a generated mock exam.
- Across five completed mock exams, no question repeated in the same final position.
- Mock exposure balancing stayed between 2 and 3 uses per question across the five completed mocks.
- Active exam answer selection, flagging, and submission work.
- Results review renders rationales and the missed-reason tagging UI.
- Missed-reason tag and personal review note persist after refresh.
- Analytics updates with missed-question patterns.
- Practice by Missed Reason starts from tagged missed-question history.
- Settings import accepts valid question JSON and preserves existing progress.

## Commands

- `npm run validate:questions`: passed
- `npm run build`: passed
- `npm run lint`: passed

## Known Limitations

- The runtime question bank is cached by the production service worker and by normal browser cache behavior. On a first-ever load with no network and no prior cache, the app falls back to the demo seed bank and shows a fallback notice.
