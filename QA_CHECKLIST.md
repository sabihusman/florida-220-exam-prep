# QA Checklist

Date: 2026-05-29

## Visual QA

Tested with Chrome against the local Vite app at `http://127.0.0.1:5173`.

Viewports checked:

- Desktop: 1440 x 1200
- Tablet: 900 x 1100
- Mobile: 390 x 1000

Themes checked:

- Light mode
- Dark mode

Screens reviewed:

- Dashboard: passed
- Mock Exams: passed
- Practice by Section: passed
- Question Bank: passed
- Active Exam Screen: passed after capping the 175-question navigator height
- Results Review: passed after improving answer/rationale order
- Analytics: passed after adding performance-by-mode separation
- Settings / Import Export: passed

Screenshots were captured in `qa-screenshots/`.

## Flow QA

Passed:

- Started Mock Exam 1.
- Answered questions.
- Flagged a question.
- Submitted the mock exam.
- Opened Results Review.
- Added a `Why did I miss this?` missed-reason tag.
- Refreshed and confirmed missed-reason data persisted in local storage.
- Started section practice.
- Answered a practice question.
- Confirmed immediate rationale review appeared.
- Bookmarked a reviewed question.
- Viewed Analytics after mock and practice activity.
- Confirmed missed-question patterns appear in Analytics.
- Confirmed analytics separates mock exams, section practice, missed review, and weak-area practice.
- Export progress button triggered without breaking state.
- Imported valid question-bank JSON through Settings.
- Confirmed imported question was saved to local state.

## Fixes Made During QA

- Shortened the mock exam demo-bank warning so it is readable on mobile.
- Added an internal scroll area to the 175-question navigator.
- Increased touch target sizing for buttons and chips.
- Reordered review content:
  - user answer
  - correct answer
  - explanation
  - answer-by-answer rationale
  - key concept
  - common trap
  - study tip
  - missed-reason tag for incorrect answers
- Added a second direct related-section practice button from review.
- Added `Performance by mode` analytics to keep mock, section-practice, missed-review, and weak-area data separate.
- Hid the mobile navigation scrollbar while preserving horizontal scroll.
- Cleaned up Settings import copy.

## Known Limitations

- The app currently uses a small seed question bank for flow testing, not the full 400-question bank.
- Mock exams intentionally reuse seed questions in demo mode because there are not enough active questions yet.
- The demo-bank warning should disappear naturally once a full imported bank is available.
- Import validation checks required schema fields, answer choices, rationales, section IDs, difficulty, and cognitive skill. More advanced semantic duplicate detection can be added when the 400-question bank import workflow begins.
- PWA service worker registration is configured for production builds; dev mode serves through Vite.

## Final Verification

- `npm run build`: passed
- `npm run lint`: passed
