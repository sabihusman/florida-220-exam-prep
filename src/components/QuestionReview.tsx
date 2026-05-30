import { MISSED_REASON_LABELS } from "../data/sections";
import { useAppState } from "../services/storage";
import type { AnswerAttempt, AnswerChoiceKey, MissedReason, Question } from "../types";
import { Button, Card, Chip, FieldLabel, TextArea } from "./ui";

const choiceKeys: AnswerChoiceKey[] = ["A", "B", "C", "D"];

export function QuestionReview({
  question,
  record,
  navigate
}: {
  question: Question;
  record: AnswerAttempt | null;
  navigate: (route: string) => void;
}) {
  const { actions, state } = useAppState();
  const questionState = state.userQuestionStates[question.id];
  const selected = record?.selectedAnswer ?? null;
  const isIncorrect = record ? !record.isCorrect : selected !== question.correctAnswer;
  const selectedLabel = selected ? `${selected}. ${question.choices[selected]}` : "No answer selected";
  const correctLabel = `${question.correctAnswer}. ${question.choices[question.correctAnswer]}`;

  const updateReview = (updates: Partial<Pick<AnswerAttempt, "missedReason" | "missedReasonNote" | "personalReviewNote" | "needsFollowUpReview">>) => {
    if (record) actions.updateAnswerReview(record.answerAttemptId, updates);
  };

  const startSectionPractice = () => {
    const attempt = actions.createPracticeAttempt({
      source: "section",
      sectionId: question.sectionId,
      subtopicId: question.subtopicId,
      feedbackMode: "immediate",
      targetCount: 10
    });
    navigate(`exam/${attempt.id}`);
  };

  return (
    <Card className="print-break p-4 sm:p-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            {question.relatedSection} / {question.relatedSubtopic}
          </div>
          <h3 className="mt-2 text-base font-semibold leading-6 text-slate-950 dark:text-white">{question.stem}</h3>
        </div>
        <button
          className={`no-print rounded-md border px-3 py-2 text-sm font-semibold ${
            questionState?.bookmarked
              ? "border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-500 dark:bg-amber-950 dark:text-amber-200"
              : "border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-200"
          }`}
          onClick={() => actions.toggleBookmark(question.id)}
        >
          {questionState?.bookmarked ? "Bookmarked" : "Bookmark"}
        </button>
      </div>

      <div
        className={`mt-4 rounded-lg border p-4 ${
          isIncorrect
            ? "border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950"
            : "border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950"
        }`}
      >
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">Your answer</div>
            <div className={`mt-1 text-sm font-semibold ${isIncorrect ? "text-rose-800 dark:text-rose-100" : "text-emerald-800 dark:text-emerald-100"}`}>
              {selectedLabel}
            </div>
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">Correct answer</div>
            <div className="mt-1 text-sm font-semibold text-emerald-800 dark:text-emerald-100">{correctLabel}</div>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-md bg-slate-50 p-4 dark:bg-slate-950">
        <div className="text-sm font-bold text-slate-950 dark:text-white">Explanation</div>
        <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">{question.correctAnswerExplanation}</p>
      </div>

      <div className="mt-5">
        <div className="text-sm font-bold text-slate-950 dark:text-white">Why each answer is right or wrong</div>
        <div className="mt-3 grid gap-2">
        {choiceKeys.map((key) => {
          const isCorrect = key === question.correctAnswer;
          const isSelected = key === selected;
          return (
            <div
              key={key}
              className={`rounded-md border p-3 text-sm ${
                isCorrect
                  ? "border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-100"
                  : isSelected
                    ? "border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-700 dark:bg-rose-950 dark:text-rose-100"
                    : "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
              }`}
            >
              <div className="font-semibold">
                {key}. {question.choices[key]}
                {isCorrect ? " - Correct" : isSelected ? " - Selected" : ""}
              </div>
              <p className="mt-1 leading-5">{question.wrongAnswerExplanations[key]}</p>
            </div>
          );
        })}
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <div className="rounded-md bg-slate-50 p-4 dark:bg-slate-950">
          <div className="text-sm font-bold text-slate-950 dark:text-white">Key concept</div>
          <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">{question.keyConcept}</p>
        </div>
        <div className="rounded-md bg-slate-50 p-4 dark:bg-slate-950">
          <div className="text-sm font-bold text-slate-950 dark:text-white">Common trap</div>
          <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">{question.commonTrap}</p>
        </div>
        <div className="rounded-md bg-slate-50 p-4 dark:bg-slate-950">
          <div className="text-sm font-bold text-slate-950 dark:text-white">Study tip</div>
          <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">{question.studyTip}</p>
        </div>
      </div>

      {isIncorrect && record ? (
        <div className="no-print mt-5 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-sm font-bold text-slate-950 dark:text-white">Why did I miss this?</div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Optional, editable, and used to make your analytics smarter.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {Object.entries(MISSED_REASON_LABELS).map(([reason, label]) => (
              <Chip
                key={reason}
                active={record.missedReason === reason}
                onClick={() =>
                  updateReview({
                    missedReason: record.missedReason === reason ? null : (reason as MissedReason),
                    missedReasonNote: reason === "other" ? record.missedReasonNote : null
                  })
                }
              >
                {label}
              </Chip>
            ))}
          </div>
          {record.missedReason === "other" ? (
            <div className="mt-4">
              <FieldLabel>Short note for Other</FieldLabel>
              <TextArea
                className="mt-2 min-h-16"
                value={record.missedReasonNote ?? ""}
                onChange={(event) => updateReview({ missedReasonNote: event.target.value })}
                placeholder="What happened here?"
              />
            </div>
          ) : null}
          <div className="mt-4">
            <FieldLabel>Personal review note</FieldLabel>
            <TextArea
              className="mt-2 min-h-20"
              value={record.personalReviewNote ?? ""}
              onChange={(event) => updateReview({ personalReviewNote: event.target.value })}
              placeholder="Add a reminder in your own words."
            />
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={record.needsFollowUpReview}
              onChange={(event) => updateReview({ needsFollowUpReview: event.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-brand-600"
            />
            Needs follow-up review
          </label>
        </div>
      ) : null}

      <div className="no-print mt-5 flex flex-wrap gap-2">
        <Button variant="secondary" onClick={startSectionPractice}>
          Practice more questions from this section
        </Button>
        <Button variant="ghost" onClick={() => navigate(`practice?section=${question.sectionId}`)}>
          Open related section
        </Button>
      </div>
    </Card>
  );
}
