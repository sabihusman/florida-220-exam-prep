import { useMemo, useState } from "react";
import { OFFICIAL_SECTIONS, SECTION_BY_ID } from "../data/sections";
import { useAppState } from "../services/storage";
import type { AnswerChoiceKey, Question, SectionId } from "../types";
import { PageHeader } from "../components/Layout";
import { Button, Card, Chip, Dialog, EmptyState, Select, StatCard } from "../components/ui";

const choiceKeys: AnswerChoiceKey[] = ["A", "B", "C", "D"];

function QuestionDetailModal({ question, onClose }: { question: Question; onClose: () => void }) {
  const { state, actions } = useAppState();
  const bookmarked = state.userQuestionStates[question.id]?.bookmarked ?? false;

  return (
    <Dialog open onClose={onClose} title="Question detail" className="max-w-2xl">
      <div className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
        {SECTION_BY_ID[question.sectionId].shortName} / {question.subtopicName}
      </div>
      <p className="mt-3 text-base font-semibold leading-6 text-slate-950 dark:text-white">{question.stem}</p>

      <div className="mt-5 grid gap-2">
        {choiceKeys.map((key) => {
          const isCorrect = key === question.correctAnswer;
          return (
            <div
              key={key}
              className={`rounded-md border p-3 text-sm ${
                isCorrect
                  ? "border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-100"
                  : "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
              }`}
            >
              <div className="font-semibold">
                {key}. {question.choices[key]}
                {isCorrect ? " ✓ Correct" : ""}
              </div>
              <p className="mt-1 leading-5 text-slate-600 dark:text-slate-300">{question.wrongAnswerExplanations[key]}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-5 rounded-md bg-slate-50 p-4 dark:bg-slate-950">
        <div className="text-sm font-bold text-slate-950 dark:text-white">Explanation</div>
        <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">{question.correctAnswerExplanation}</p>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <div className="rounded-md bg-slate-50 p-3 dark:bg-slate-950">
          <div className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Key concept</div>
          <p className="mt-1 text-sm leading-5 text-slate-700 dark:text-slate-300">{question.keyConcept}</p>
        </div>
        <div className="rounded-md bg-slate-50 p-3 dark:bg-slate-950">
          <div className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Common trap</div>
          <p className="mt-1 text-sm leading-5 text-slate-700 dark:text-slate-300">{question.commonTrap}</p>
        </div>
        <div className="rounded-md bg-slate-50 p-3 dark:bg-slate-950">
          <div className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Study tip</div>
          <p className="mt-1 text-sm leading-5 text-slate-700 dark:text-slate-300">{question.studyTip}</p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <div className="flex gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="rounded-full bg-slate-100 px-2 py-1 font-semibold dark:bg-slate-800">{question.difficulty}</span>
          <span className="rounded-full bg-slate-100 px-2 py-1 font-semibold dark:bg-slate-800">{question.cognitiveSkill}</span>
        </div>
        <Button
          variant={bookmarked ? "primary" : "secondary"}
          onClick={() => actions.toggleBookmark(question.id)}
        >
          {bookmarked ? "Bookmarked" : "Bookmark"}
        </Button>
      </div>
    </Dialog>
  );
}

export function QuestionBank({ navigate }: { navigate: (route: string) => void }) {
  const { state } = useAppState();
  const [query, setQuery] = useState("");
  const [sectionFilter, setSectionFilter] = useState<SectionId | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedQuestion = selectedId ? (state.questions.find((q) => q.id === selectedId) ?? null) : null;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return state.questions.filter((question) => {
      if (sectionFilter !== "all" && question.sectionId !== sectionFilter) return false;
      if (!needle) return true;
      return [
        question.stem,
        question.keyConcept,
        question.commonTrap,
        question.subtopicName,
        question.tags.join(" ")
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [query, sectionFilter, state.questions]);

  const active = state.questions.filter((question) => question.status === "active");

  return (
    <>
      <PageHeader
        eyebrow="Question bank"
        title="Bank readiness"
        description="The app ships with a small sample bank for flow testing and supports a larger imported 400-plus question bank later."
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Total questions" value={String(state.questions.length)} detail="Includes draft, active, retired" />
        <StatCard label="Active questions" value={String(active.length)} detail="Eligible for practice and mocks" />
        <StatCard label="Official sections" value={String(OFFICIAL_SECTIONS.length)} detail="Weighted blueprint loaded" />
        <StatCard label="Launch target" value="400+" detail="Import-ready; not hardcoded" />
      </div>

      <Card className="mt-6 p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_260px]">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search stems, concepts, traps, tags"
            className="min-h-10 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <Select value={sectionFilter} onChange={(event) => setSectionFilter(event.target.value as SectionId | "all")}>
            <option value="all">All sections</option>
            {OFFICIAL_SECTIONS.map((section) => (
              <option key={section.id} value={section.id}>
                {section.shortName}
              </option>
            ))}
          </Select>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {OFFICIAL_SECTIONS.map((section) => {
            const count = active.filter((question) => question.sectionId === section.id).length;
            return (
              <Chip key={section.id} active={sectionFilter === section.id} onClick={() => setSectionFilter(section.id)}>
                {section.shortName}: {count}/{section.minimumBankQuestions}
              </Chip>
            );
          })}
        </div>
      </Card>

      <div className="mt-6 grid gap-4">
        {filtered.length ? (
          filtered.map((question) => (
            <button
              key={question.id}
              onClick={() => setSelectedId(question.id)}
              className="w-full rounded-lg border border-slate-200 bg-white p-4 text-left shadow-soft transition hover:border-brand-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-500"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                    {SECTION_BY_ID[question.sectionId].shortName} / {question.subtopicName}
                  </div>
                  <h2 className="mt-2 font-semibold leading-6 text-slate-950 dark:text-white">{question.stem}</h2>
                </div>
                <div className="flex shrink-0 gap-2">
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {question.difficulty}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {question.cognitiveSkill}
                  </span>
                </div>
              </div>
              <div className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                Key concept: {question.keyConcept}. Trap: {question.commonTrap}
              </div>
              <div className="mt-2 text-xs font-semibold text-brand-600 dark:text-sky-400">View full question →</div>
            </button>
          ))
        ) : (
          <EmptyState
            title="No matching questions"
            body="Try a broader search or import a richer question bank from Settings."
            action={
              <button className="text-sm font-semibold text-brand-600 dark:text-sky-300" onClick={() => navigate("settings")}>
                Go to import/export
              </button>
            }
          />
        )}
      </div>

      {selectedQuestion ? (
        <QuestionDetailModal question={selectedQuestion} onClose={() => setSelectedId(null)} />
      ) : null}
    </>
  );
}
