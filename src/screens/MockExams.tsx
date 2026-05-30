import { getAttemptScore } from "../services/analytics";
import { useAppState } from "../services/storage";
import { formatDate } from "../utils/format";
import { PageHeader } from "../components/Layout";
import { Button, Card, ProgressBar } from "../components/ui";

export function MockExams({ navigate }: { navigate: (route: string) => void }) {
  const { state, actions } = useAppState();
  const numbers = [1, 2, 3, 4, 5] as const;

  const start = (mockExamNumber: 1 | 2 | 3 | 4 | 5) => {
    const active = state.attempts.find(
      (attempt) => attempt.mode === "mock" && attempt.mockExamNumber === mockExamNumber && attempt.status === "active"
    );
    const attempt = active ?? actions.createMockAttempt(mockExamNumber);
    navigate(`exam/${attempt.id}`);
  };

  return (
    <>
      <PageHeader
        eyebrow="Full-length mocks"
        title="Five official-structure mock exams"
        description="Each attempt uses 175 questions, 160 scored items, 15 hidden pretest items, weighted sections, a 3-hour timer, and saved progress."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {numbers.map((number) => {
          const attempts = state.attempts.filter((attempt) => attempt.mode === "mock" && attempt.mockExamNumber === number);
          const active = attempts.find((attempt) => attempt.status === "active");
          const completed = attempts.find((attempt) => attempt.status === "completed");
          const score = completed ? getAttemptScore(completed, state) : null;
          return (
            <Card key={number} className="flex flex-col p-5">
              <div className="text-sm font-semibold text-slate-500 dark:text-slate-400">Mock Exam</div>
              <div className="mt-1 text-3xl font-bold text-slate-950 dark:text-white">{number}</div>
              <div className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                {active
                  ? `In progress, updated ${formatDate(active.updatedAt)}`
                  : score
                    ? `${score.percent}% ${score.passed ? "pass" : "needs work"}`
                    : "Not started"}
              </div>
              <div className="mt-4">
                <ProgressBar value={score?.percent ?? 0} />
              </div>
              {completed ? (
                <Button variant="secondary" className="mt-4" onClick={() => navigate(`results/${completed.id}`)}>
                  Review results
                </Button>
              ) : null}
              <Button className="mt-auto" onClick={() => start(number)}>
                {active ? "Resume" : completed ? "New attempt" : "Start"}
              </Button>
            </Card>
          );
        })}
      </div>

      <Card className="mt-6 p-5">
        <h2 className="text-lg font-bold text-slate-950 dark:text-white">Blueprint behavior</h2>
        <div className="mt-3 grid gap-3 text-sm text-slate-600 dark:text-slate-300 md:grid-cols-3">
          <div className="rounded-md bg-slate-50 p-3 dark:bg-slate-950">Lower-exposure questions are preferred first.</div>
          <div className="rounded-md bg-slate-50 p-3 dark:bg-slate-950">Recent mock repeats and same-position repeats are penalized.</div>
          <div className="rounded-md bg-slate-50 p-3 dark:bg-slate-950">Demo seed questions may repeat until a larger bank is imported.</div>
        </div>
      </Card>
    </>
  );
}
