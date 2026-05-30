import { MISSED_REASON_LABELS } from "../data/sections";
import {
  getMissedReasonBySection,
  getMissedReasonBySubtopic,
  getMissedReasonStats,
  getRecommendations,
  getSectionStats,
  getWeakSections
} from "../services/analytics";
import { useAppState } from "../services/storage";
import type { MissedReason, SectionId } from "../types";
import { PageHeader } from "../components/Layout";
import { Button, Card, ProgressBar, StatCard } from "../components/ui";

export function Analytics({ navigate }: { navigate: (route: string) => void }) {
  const { state, actions } = useAppState();
  const sectionStats = getSectionStats(state);
  const weakSections = getWeakSections(state).slice(0, 5);
  const missedReasonStats = getMissedReasonStats(state);
  const bySection = getMissedReasonBySection(state);
  const bySubtopic = getMissedReasonBySubtopic(state).slice(0, 8);
  const recommendations = getRecommendations(state);
  const maxMissed = Math.max(1, ...missedReasonStats.map((item) => item.count));
  const modeRows = [
    {
      label: "Mock exams",
      records: state.answerHistory.filter((record) => record.attemptMode === "mock" && record.isScored && !record.isPretest)
    },
    {
      label: "Section practice",
      records: state.answerHistory.filter(
        (record) => record.attemptMode === "practice" && record.practiceSource === "section" && record.isScored
      )
    },
    {
      label: "Missed review",
      records: state.answerHistory.filter(
        (record) => record.attemptMode === "practice" && (record.practiceSource === "missed" || record.practiceSource === "missedReason")
      )
    },
    {
      label: "Weak-area practice",
      records: state.answerHistory.filter((record) => record.attemptMode === "practice" && record.practiceSource === "weakArea")
    }
  ].map((row) => {
    const answeredRecords = row.records.filter((record) => record.selectedAnswer !== null);
    const correct = answeredRecords.filter((record) => record.isCorrect).length;
    return {
      label: row.label,
      answered: answeredRecords.length,
      accuracy: answeredRecords.length ? Math.round((correct / answeredRecords.length) * 100) : null
    };
  });

  const startSectionPractice = (sectionId: SectionId) => {
    const attempt = actions.createPracticeAttempt({ source: "weakArea", sectionId, feedbackMode: "immediate", targetCount: 10 });
    navigate(`exam/${attempt.id}`);
  };

  const startReasonPractice = (reason: MissedReason) => {
    const attempt = actions.createPracticeAttempt({ source: "missedReason", missedReason: reason, feedbackMode: "immediate", targetCount: 12 });
    if (attempt.questions.length > 0) navigate(`exam/${attempt.id}`);
    else navigate(`practice?reason=${reason}`);
  };

  const answered = state.answerHistory.filter((record) => record.isScored && !record.isPretest && record.selectedAnswer !== null);
  const tagged = answered.filter((record) => !record.isCorrect && record.missedReason).length;

  return (
    <>
      <PageHeader
        eyebrow="Analytics"
        title="Weak areas and missed-question patterns"
        description="Analytics are separated by mock exams, section practice, missed review, and weak-area practice so recommendations stay useful."
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Answered" value={String(answered.length)} detail="Scored practice and mock answers" />
        <StatCard label="Tagged misses" value={String(tagged)} detail="Missed-reason labels saved" />
        <StatCard label="Sections with data" value={String(sectionStats.filter((section) => section.completed > 0).length)} detail="Out of 9 official sections" />
        <StatCard label="Imported bank ready" value={String(state.questions.length)} detail="Questions can scale past 400" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_380px]">
        <Card className="p-5">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">Weakest sections</h2>
          <div className="mt-4 grid gap-3">
            {weakSections.map((section) => (
              <div key={section.sectionId} className="rounded-md border border-slate-200 p-4 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-slate-950 dark:text-white">{section.sectionName}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {section.completed} answered / {section.masteryStatus} / {section.weaknessLevel} weakness
                    </div>
                  </div>
                  <Button variant="secondary" onClick={() => startSectionPractice(section.sectionId)}>
                    Practice
                  </Button>
                </div>
                <div className="mt-3">
                  <ProgressBar value={section.accuracy ?? 0} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">Recommendations</h2>
          <div className="mt-4 grid gap-3">
            {recommendations.map((recommendation) => (
              <div key={recommendation} className="rounded-md bg-slate-50 p-3 text-sm text-slate-700 dark:bg-slate-950 dark:text-slate-200">
                {recommendation}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="mt-6 p-5">
        <h2 className="text-lg font-bold text-slate-950 dark:text-white">Performance by mode</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Mock exams, section practice, missed review, and weak-area practice stay separated for cleaner recommendations.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-4">
          {modeRows.map((row) => (
            <div key={row.label} className="rounded-md border border-slate-200 p-4 dark:border-slate-800">
              <div className="text-sm font-semibold text-slate-950 dark:text-white">{row.label}</div>
              <div className="mt-2 text-2xl font-bold text-slate-950 dark:text-white">
                {row.accuracy === null ? "No data" : `${row.accuracy}%`}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{row.answered} answered</div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="mt-6 p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-white">Missed Question Patterns</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Counts by why you missed a question. Untagged is shown separately.
            </p>
          </div>
          <Button variant="secondary" onClick={() => navigate("practice")}>
            Practice options
          </Button>
        </div>
        <div className="mt-5 grid gap-3">
          {missedReasonStats.map((item) => (
            <div key={item.reason} className="rounded-md border border-slate-200 p-3 dark:border-slate-800">
              <div className="flex items-center justify-between gap-3 text-sm">
                <div className="font-semibold text-slate-950 dark:text-white">{item.label}</div>
                <div className="text-slate-500 dark:text-slate-400">{item.count}</div>
              </div>
              <div className="mt-2">
                <ProgressBar value={item.count} max={maxMissed} />
              </div>
              {item.reason !== "untagged" && item.count > 0 ? (
                <Button variant="ghost" className="mt-2 px-0" onClick={() => startReasonPractice(item.reason as MissedReason)}>
                  Practice this pattern
                </Button>
              ) : null}
            </div>
          ))}
        </div>
      </Card>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">Trends by section</h2>
          <div className="mt-4 grid gap-3">
            {bySection.map((row) => (
              <div key={row.sectionId} className="rounded-md bg-slate-50 p-3 text-sm dark:bg-slate-950">
                <div className="font-semibold text-slate-950 dark:text-white">{row.sectionName}</div>
                <div className="text-slate-600 dark:text-slate-300">
                  {row.count > 0 ? `Mostly ${row.topLabel.toLowerCase()}` : "No missed pattern yet"}
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">Trends by subtopic</h2>
          <div className="mt-4 grid gap-3">
            {bySubtopic.length ? (
              bySubtopic.map((row) => (
                <div key={`${row.sectionName}-${row.subtopicName}`} className="rounded-md bg-slate-50 p-3 text-sm dark:bg-slate-950">
                  <div className="font-semibold text-slate-950 dark:text-white">{row.subtopicName}</div>
                  <div className="text-slate-600 dark:text-slate-300">
                    {row.sectionName}: mostly {row.topLabel.toLowerCase()} ({row.count})
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-md bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-950 dark:text-slate-300">
                Subtopic trends appear after missed questions are reviewed.
              </div>
            )}
          </div>
        </Card>
      </div>

      <Card className="mt-6 p-5">
        <h2 className="text-lg font-bold text-slate-950 dark:text-white">Recommendation rules</h2>
        <div className="mt-3 grid gap-2 text-sm text-slate-600 dark:text-slate-300 md:grid-cols-2">
          {Object.entries(MISSED_REASON_LABELS).map(([reason, label]) => (
            <div key={reason} className="rounded-md bg-slate-50 p-3 dark:bg-slate-950">
              <span className="font-semibold text-slate-900 dark:text-white">{label}:</span>{" "}
              {reason === "misread_question"
                ? "slower review and key-word flagging"
                : reason === "calculation_mistake"
                  ? "calculation practice"
                  : reason === "confused_terms"
                    ? "comparison drills"
                    : reason === "unknown_concept"
                      ? "foundational section review"
                      : "targeted missed-question review"}
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}
