import { OFFICIAL_SECTIONS } from "../data/sections";
import { getAttemptScore, getMissedReasonStats, getRecommendations, getWeakSections } from "../services/analytics";
import { useAppState } from "../services/storage";
import { formatDate } from "../utils/format";
import { PageHeader } from "../components/Layout";
import { Button, Card, ProgressBar, StatCard } from "../components/ui";

export function Dashboard({ navigate }: { navigate: (route: string) => void }) {
  const { state } = useAppState();
  const activeAttempt = state.attempts.find((attempt) => attempt.status === "active");
  const completedMocks = state.attempts.filter((attempt) => attempt.mode === "mock" && attempt.status === "completed");
  const lastMock = completedMocks[0];
  const lastScore = lastMock ? getAttemptScore(lastMock, state) : null;
  const answered = state.answerHistory.filter((record) => record.isScored && !record.isPretest && record.selectedAnswer !== null);
  const correct = answered.filter((record) => record.isCorrect).length;
  const weak = getWeakSections(state).slice(0, 3);
  const missed = getMissedReasonStats(state).filter((item) => item.count > 0).slice(0, 4);
  const recommendations = getRecommendations(state).slice(0, 3);

  return (
    <>
      <PageHeader
        eyebrow="Study dashboard"
        title="Know what to practice next"
        description="Mock exams stay exam-like. Practice and review stay focused on learning, weak areas, and why questions were missed."
        action={
          activeAttempt ? (
            <Button onClick={() => navigate(`exam/${activeAttempt.id}`)}>Resume active attempt</Button>
          ) : (
            <Button onClick={() => navigate("mock-exams")}>Start a mock exam</Button>
          )
        }
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Question bank" value={String(state.questions.filter((q) => q.status === "active").length)} detail="Active questions" />
        <StatCard label="Completed mocks" value={`${completedMocks.length}/5`} detail={lastScore ? `Last score ${lastScore.percent}%` : "No mock completed yet"} />
        <StatCard
          label="Overall accuracy"
          value={answered.length ? `${Math.round((correct / answered.length) * 100)}%` : "No data"}
          detail={`${answered.length} answered`}
        />
        <StatCard label="Missed reviews" value={String(state.answerHistory.filter((record) => !record.isCorrect).length)} detail="Ready for pattern tracking" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_.8fr]">
        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-950 dark:text-white">Weakest Areas</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Based on accuracy, confidence, and time per question.</p>
            </div>
            <Button variant="secondary" onClick={() => navigate("analytics")}>
              Analytics
            </Button>
          </div>
          <div className="mt-4 grid gap-3">
            {weak.map((section) => (
              <button
                key={section.sectionId}
                onClick={() => navigate(`practice?section=${section.sectionId}`)}
                className="rounded-lg border border-slate-200 p-4 text-left transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="font-semibold text-slate-950 dark:text-white">{section.sectionName}</div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">{section.accuracy === null ? "No data" : `${section.accuracy}%`}</div>
                </div>
                <div className="mt-2">
                  <ProgressBar value={section.accuracy ?? 0} />
                </div>
                <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  {section.completed} answered / {section.masteryStatus}
                </div>
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">Missed Question Patterns</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">The review tags will get more useful as you label misses.</p>
          <div className="mt-4 grid gap-3">
            {missed.length ? (
              missed.map((item) => (
                <div key={item.reason} className="rounded-md bg-slate-50 p-3 dark:bg-slate-950">
                  <div className="flex justify-between gap-3 text-sm font-semibold">
                    <span>{item.label}</span>
                    <span>{item.count}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-md bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-950 dark:text-slate-300">
                Missed-reason analytics appear after you tag incorrect answers in review.
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">Recommended next steps</h2>
          <div className="mt-4 grid gap-3">
            {recommendations.map((recommendation) => (
              <div key={recommendation} className="rounded-md border border-slate-200 p-3 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-200">
                {recommendation}
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">Exam blueprint</h2>
          <div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <div>175 questions per mock</div>
            <div>160 scored, 15 hidden pretest</div>
            <div>3-hour timer</div>
            <div>70% passing target</div>
          </div>
          <div className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            Official sections loaded: {OFFICIAL_SECTIONS.length}. Last activity: {formatDate(state.answerHistory.at(-1)?.createdAt)}
          </div>
        </Card>
      </div>
    </>
  );
}
