import { useMemo, useState } from "react";
import { OFFICIAL_SECTIONS, SECTION_BY_ID } from "../data/sections";
import { useAppState } from "../services/storage";
import type { SectionId } from "../types";
import { PageHeader } from "../components/Layout";
import { Card, Chip, EmptyState, Select, StatCard } from "../components/ui";

export function QuestionBank({ navigate }: { navigate: (route: string) => void }) {
  const { state } = useAppState();
  const [query, setQuery] = useState("");
  const [sectionFilter, setSectionFilter] = useState<SectionId | "all">("all");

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
            <Card key={question.id} className="p-4">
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
            </Card>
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
    </>
  );
}
