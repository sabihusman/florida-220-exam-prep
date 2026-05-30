import { useMemo, useState } from "react";
import { MISSED_REASON_LABELS, SECTION_BY_ID } from "../data/sections";
import { getAttemptScore, getQuestionMap, getRecordsForAttempt } from "../services/analytics";
import { getAttemptTitle } from "../services/blueprint";
import { useAppState } from "../services/storage";
import type { SectionId } from "../types";
import { downloadText, formatDate, formatDuration } from "../utils/format";
import { QuestionReview } from "../components/QuestionReview";
import { PageHeader } from "../components/Layout";
import { Button, Card, Chip, EmptyState, ProgressBar } from "../components/ui";

export function ResultsReview({ attemptId, navigate }: { attemptId: string; navigate: (route: string) => void }) {
  const { state, actions } = useAppState();
  const attempt = state.attempts.find((item) => item.id === attemptId) ?? null;
  const questionMap = useMemo(() => getQuestionMap(state.questions), [state.questions]);
  const records = getRecordsForAttempt(attemptId, state.answerHistory);
  const [filter, setFilter] = useState<"all" | "missed" | "flagged">("all");

  if (!attempt) {
    return <EmptyState title="Results not found" body="This attempt is not in local progress." action={<Button onClick={() => navigate("dashboard")}>Dashboard</Button>} />;
  }

  const score = getAttemptScore(attempt, state);
  const sectionRows = Array.from(
    new Map(
      attempt.questions
        .filter((placement) => placement.isScored && !placement.isPretest)
        .map((placement) => [placement.sectionId, placement.sectionId])
    ).values()
  ).map((sectionId) => {
    const placements = attempt.questions.filter((placement) => placement.sectionId === sectionId && placement.isScored && !placement.isPretest);
    const correct = placements.filter((placement) => {
      const question = questionMap.get(placement.questionId);
      return question && placement.selectedAnswer === question.correctAnswer;
    }).length;
    return {
      sectionId,
      label: SECTION_BY_ID[sectionId as SectionId].shortName,
      total: placements.length,
      correct,
      percent: placements.length ? Math.round((correct / placements.length) * 100) : 0
    };
  });

  const reviewItems = attempt.questions
    .map((placement) => {
      const question = questionMap.get(placement.questionId);
      const record = records.find((item) => item.answerAttemptId === `${attempt.id}:${placement.placementId}`) ?? null;
      return { placement, question, record };
    })
    .filter((item) => item.question)
    .filter((item) => {
      if (filter === "missed") return item.record ? !item.record.isCorrect : false;
      if (filter === "flagged") return item.placement.flagged;
      return true;
    });

  const exportAttempt = () => {
    downloadText(
      `${getAttemptTitle(attempt).toLowerCase().replace(/[^a-z0-9]+/g, "-")}-results.json`,
      JSON.stringify({ attempt, records }, null, 2)
    );
  };

  const startWeakPractice = (sectionId: SectionId) => {
    const practice = actions.createPracticeAttempt({ source: "section", sectionId, feedbackMode: "immediate", targetCount: 10 });
    navigate(`exam/${practice.id}`);
  };

  return (
    <>
      <PageHeader
        eyebrow="Results review"
        title={getAttemptTitle(attempt)}
        description={`Submitted ${formatDate(attempt.submittedAt)}. Review rationales first, then tag why missed answers happened.`}
        action={
          <>
            <Button variant="secondary" onClick={() => window.print()}>
              Print
            </Button>
            <Button variant="secondary" onClick={exportAttempt}>
              Export
            </Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="p-4">
          <div className="text-sm text-slate-500 dark:text-slate-400">Score</div>
          <div className="mt-2 text-3xl font-bold text-slate-950 dark:text-white">{score.percent}%</div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">{score.correct}/{score.total} scored correct</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-slate-500 dark:text-slate-400">Status</div>
          <div className={`mt-2 text-2xl font-bold ${score.passed ? "text-emerald-600" : "text-amber-600"}`}>
            {score.passed ? "Passing" : "Needs work"}
          </div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">Target 70%</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-slate-500 dark:text-slate-400">Answered</div>
          <div className="mt-2 text-3xl font-bold text-slate-950 dark:text-white">{score.answered}</div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">{score.total - score.answered} unanswered scored</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-slate-500 dark:text-slate-400">Time spent</div>
          <div className="mt-2 text-3xl font-bold text-slate-950 dark:text-white">
            {formatDuration(attempt.questions.reduce((sum, item) => sum + item.elapsedSeconds, 0))}
          </div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">Tracked per question</div>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_360px]">
        <Card className="p-5">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">Section performance</h2>
          <div className="mt-4 grid gap-3">
            {sectionRows.map((row) => (
              <div key={row.sectionId} className="rounded-md border border-slate-200 p-3 dark:border-slate-800">
                <div className="flex items-center justify-between gap-3">
                  <div className="font-semibold">{row.label}</div>
                  <button
                    className="no-print text-sm font-semibold text-brand-600 dark:text-sky-300"
                    onClick={() => startWeakPractice(row.sectionId as SectionId)}
                  >
                    Practice
                  </button>
                </div>
                <div className="mt-2">
                  <ProgressBar value={row.percent} />
                </div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {row.correct}/{row.total} correct, {row.percent}%
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">Weakest Areas</h2>
          <div className="mt-4 space-y-3">
            {sectionRows
              .slice()
              .sort((a, b) => a.percent - b.percent)
              .slice(0, 3)
              .map((row) => (
                <button
                  key={row.sectionId}
                  onClick={() => startWeakPractice(row.sectionId as SectionId)}
                  className="block w-full rounded-md bg-slate-50 p-3 text-left text-sm dark:bg-slate-950"
                >
                  <div className="font-semibold">{row.label}</div>
                  <div className="text-slate-500 dark:text-slate-400">{row.percent}% accuracy. Tap to practice this section.</div>
                </button>
              ))}
          </div>
        </Card>
      </div>

      <div className="no-print mt-6 flex flex-wrap gap-2">
        <Chip active={filter === "all"} onClick={() => setFilter("all")}>
          All questions
        </Chip>
        <Chip active={filter === "missed"} onClick={() => setFilter("missed")}>
          Missed only
        </Chip>
        <Chip active={filter === "flagged"} onClick={() => setFilter("flagged")}>
          Flagged
        </Chip>
      </div>

      <div className="mt-4 space-y-4">
        {reviewItems.map(({ placement, question, record }) =>
          question ? (
            <QuestionReview key={placement.placementId} question={question} record={record} navigate={navigate} />
          ) : null
        )}
      </div>

      {records.some((record) => !record.isCorrect && !record.missedReason) ? (
        <Card className="no-print mt-6 p-4 text-sm text-slate-600 dark:text-slate-300">
          Missed-reason tags are optional. Untagged misses appear separately in analytics until you label them.
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Available reasons: {Object.values(MISSED_REASON_LABELS).join(", ")}.
          </div>
        </Card>
      ) : null}
    </>
  );
}
