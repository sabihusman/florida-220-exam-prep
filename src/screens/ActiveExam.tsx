import { useEffect, useMemo, useState } from "react";
import { getAttemptTitle } from "../services/blueprint";
import { useAppState, answerRecordId } from "../services/storage";
import { getAttemptScore, getQuestionMap } from "../services/analytics";
import type { AnswerChoiceKey, ConfidenceRating } from "../types";
import { formatDuration } from "../utils/format";
import { QuestionReview } from "../components/QuestionReview";
import { PageHeader } from "../components/Layout";
import { Button, Card, Chip, Dialog, EmptyState, TextArea } from "../components/ui";

const choiceKeys: AnswerChoiceKey[] = ["A", "B", "C", "D"];

export function ActiveExam({ attemptId, navigate }: { attemptId: string; navigate: (route: string) => void }) {
  const { state, actions } = useAppState();
  const attempt = state.attempts.find((item) => item.id === attemptId) ?? null;
  const questionMap = useMemo(() => getQuestionMap(state.questions), [state.questions]);
  const [now, setNow] = useState(Date.now());
  const [enteredAt, setEnteredAt] = useState(Date.now());
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setEnteredAt(Date.now());
  }, [attempt?.currentIndex]);

  useEffect(() => {
    if (!attempt || attempt.mode !== "mock" || attempt.status !== "active") return;
    if (new Date(attempt.expiresAt).getTime() <= now) {
      actions.completeAttempt(attempt.id);
      navigate(`results/${attempt.id}`);
    }
  }, [attempt, actions, navigate, now]);

  if (!attempt) {
    return <EmptyState title="Attempt not found" body="This attempt may have been deleted or imported over." action={<Button onClick={() => navigate("dashboard")}>Go to dashboard</Button>} />;
  }

  if (attempt.questions.length === 0) {
    return (
      <EmptyState
        title="No questions matched"
        body={attempt.blueprintWarning ?? "Try a broader section, missed-only practice, or import more questions."}
        action={<Button onClick={() => navigate("practice")}>Back to practice</Button>}
      />
    );
  }

  if (attempt.status === "completed") {
    return <EmptyState title="Attempt completed" body="The results review is ready." action={<Button onClick={() => navigate(`results/${attempt.id}`)}>Open results</Button>} />;
  }

  const placement = attempt.questions[attempt.currentIndex];
  const question = questionMap.get(placement.questionId);
  const timeLeft = attempt.mode === "mock" ? Math.max(0, Math.floor((new Date(attempt.expiresAt).getTime() - now) / 1000)) : null;
  const answeredCount = attempt.questions.filter((item) => item.selectedAnswer !== null).length;
  const flaggedCount = attempt.questions.filter((item) => item.flagged).length;
  const score = getAttemptScore(attempt, state);
  const record = state.answerHistory.find((item) => item.answerAttemptId === answerRecordId(attempt.id, placement.placementId)) ?? null;

  const markElapsed = () => {
    const elapsed = Math.max(0, Math.round((Date.now() - enteredAt) / 1000));
    if (elapsed > 0) {
      actions.updateAttemptQuestion(attempt.id, placement.placementId, {
        elapsedSeconds: placement.elapsedSeconds + elapsed
      });
      setEnteredAt(Date.now());
    }
  };

  const selectAnswer = (answer: AnswerChoiceKey) => {
    markElapsed();
    actions.updateAttemptQuestion(attempt.id, placement.placementId, { selectedAnswer: answer });
  };

  const goTo = (index: number) => {
    markElapsed();
    actions.setAttemptIndex(attempt.id, index);
  };

  const finish = () => {
    setShowSubmitConfirm(false);
    markElapsed();
    actions.completeAttempt(attempt.id);
    navigate(`results/${attempt.id}`);
  };

  const handleSubmitClick = () => {
    if (attempt.mode === "mock") {
      setShowSubmitConfirm(true);
    } else {
      finish();
    }
  };

  const scoredCount = attempt.questions.filter((q) => q.isScored).length;
  const unansweredCount = attempt.questions.filter((q) => q.selectedAnswer === null).length;

  return (
    <>
      <PageHeader
        eyebrow={attempt.mode === "mock" ? "Exam mode" : "Practice mode"}
        title={getAttemptTitle(attempt)}
        description={
          attempt.mode === "mock"
            ? "No feedback appears until submission. Pretest questions are hidden."
            : attempt.feedbackMode === "immediate"
              ? "Immediate feedback is enabled for learning-focused practice."
              : "Feedback appears at the end of this practice set."
        }
        action={
          <div className="flex items-center gap-2">
            {timeLeft !== null ? (
              <div className="rounded-md border border-slate-300 px-3 py-2 text-sm font-bold tabular-nums dark:border-slate-700">
                {formatDuration(timeLeft)}
              </div>
            ) : null}
            <Button variant="secondary" onClick={handleSubmitClick}>
              Submit
            </Button>
          </div>
        }
      />

      {attempt.blueprintWarning ? (
        <Card className="mb-4 border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100">
          <div className="font-bold">Demo bank notice</div>
          <div className="mt-1 leading-6">{attempt.blueprintWarning}</div>
        </Card>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card className="p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                Question {attempt.currentIndex + 1} of {attempt.questions.length}
                {attempt.mode === "mock" ? (
                  <span className="font-normal"> · {scoredCount} scored</span>
                ) : null}
              </div>
              <div className="text-sm text-slate-500 dark:text-slate-400">
                {answeredCount} answered / {flaggedCount} flagged
              </div>
            </div>

            {question ? (
              <>
                <h2 className="mt-4 text-lg font-semibold leading-7 text-slate-950 dark:text-white">{question.stem}</h2>
                <div className="mt-5 grid gap-3">
                  {choiceKeys.map((key) => (
                    <button
                      key={key}
                      onClick={() => selectAnswer(key)}
                      className={`rounded-lg border p-4 text-left text-sm transition ${
                        placement.selectedAnswer === key
                          ? "border-brand-600 bg-brand-50 text-brand-700 dark:border-sky-400 dark:bg-sky-950 dark:text-sky-100"
                          : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      <span className="font-bold">{key}.</span> {question.choices[key]}
                    </button>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  <Button
                    variant={placement.flagged ? "primary" : "secondary"}
                    onClick={() => actions.updateAttemptQuestion(attempt.id, placement.placementId, { flagged: !placement.flagged })}
                  >
                    {placement.flagged ? "Flagged" : "Flag"}
                  </Button>
                  {(["low", "medium", "high"] as ConfidenceRating[]).map((confidence) => (
                    <Chip
                      key={confidence}
                      active={placement.confidenceRating === confidence}
                      onClick={() => actions.updateAttemptQuestion(attempt.id, placement.placementId, { confidenceRating: confidence })}
                    >
                      {confidence} confidence
                    </Chip>
                  ))}
                </div>

                <TextArea
                  className="mt-4 min-h-20"
                  value={placement.personalNote}
                  onChange={(event) => actions.updateAttemptQuestion(attempt.id, placement.placementId, { personalNote: event.target.value })}
                  placeholder="Optional note for review"
                />
              </>
            ) : (
              <EmptyState title="Question missing" body="This placement points to a question that is not in the current bank." />
            )}
          </Card>

          {attempt.mode === "practice" && attempt.feedbackMode === "immediate" && question && placement.selectedAnswer ? (
            <QuestionReview question={question} record={record} navigate={navigate} />
          ) : null}

          <div className="flex items-center justify-between gap-3">
            <Button variant="secondary" disabled={attempt.currentIndex === 0} onClick={() => goTo(attempt.currentIndex - 1)}>
              Previous
            </Button>
            <Button
              disabled={attempt.currentIndex === attempt.questions.length - 1}
              onClick={() => goTo(attempt.currentIndex + 1)}
            >
              Next
            </Button>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-32 lg:self-start">
          <Card className="p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="text-sm font-bold text-slate-950 dark:text-white">Navigator</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{attempt.questions.length} questions</div>
            </div>
            <div className="mt-3 max-h-80 overflow-y-auto pr-1 sm:max-h-[28rem] lg:max-h-[34rem]">
              <div className="grid grid-cols-5 gap-2">
              {attempt.questions.map((item, index) => (
                <button
                  key={item.placementId}
                  onClick={() => goTo(index)}
                  className={`aspect-square rounded-md border text-sm font-semibold ${
                    index === attempt.currentIndex
                      ? "border-slate-950 bg-slate-950 text-white dark:border-white dark:bg-white dark:text-slate-950"
                      : item.flagged
                        ? "border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-600 dark:bg-amber-950 dark:text-amber-100"
                        : item.selectedAnswer
                          ? "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-100"
                          : "border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                  }`}
                >
                  {index + 1}
                </button>
              ))}
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="text-sm font-bold text-slate-950 dark:text-white">Attempt status</div>
            <div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <div>Answered: {answeredCount}</div>
              <div>Unanswered: {unansweredCount}</div>
              <div>Flagged: {flaggedCount}</div>
              {attempt.mode === "mock" ? (
                <>
                  <div>Scored questions: {scoredCount}</div>
                  <div>Pretest questions: {attempt.questions.length - scoredCount}</div>
                </>
              ) : null}
              <div>Current score: {attempt.mode === "mock" ? "Hidden until submit" : `${score.percent}%`}</div>
            </div>
          </Card>
        </aside>
      </div>

      <Dialog
        open={showSubmitConfirm}
        onClose={() => setShowSubmitConfirm(false)}
        title="Submit this exam?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowSubmitConfirm(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={finish}>
              Submit exam
            </Button>
          </>
        }
      >
        <p>
          You have <strong>{unansweredCount} unanswered</strong> and{" "}
          <strong>{flaggedCount} flagged</strong> question{flaggedCount !== 1 ? "s" : ""}. Once submitted, you cannot
          change your answers.
        </p>
      </Dialog>
    </>
  );
}
