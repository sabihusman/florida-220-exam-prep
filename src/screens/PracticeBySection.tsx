import { useEffect, useMemo, useState } from "react";
import { MISSED_REASON_LABELS, OFFICIAL_SECTIONS, SECTION_BY_ID } from "../data/sections";
import { getSectionStats } from "../services/analytics";
import { useAppState } from "../services/storage";
import type { FeedbackMode, MissedReason, PracticeSource, SectionId } from "../types";
import { formatDate, percent } from "../utils/format";
import { PageHeader } from "../components/Layout";
import { Button, Card, Chip, EmptyState, FieldLabel, Select } from "../components/ui";

function getParam(route: string, key: string) {
  const query = route.split("?")[1] ?? "";
  return new URLSearchParams(query).get(key);
}

export function PracticeBySection({ route, navigate }: { route: string; navigate: (route: string) => void }) {
  const { state, actions } = useAppState();
  const stats = getSectionStats(state);
  const [selectedSection, setSelectedSection] = useState<SectionId>("GL-PROP-POLICIES");
  const [selectedSubtopic, setSelectedSubtopic] = useState("");
  const [source, setSource] = useState<PracticeSource>("section");
  const [feedbackMode, setFeedbackMode] = useState<FeedbackMode>("immediate");
  const [missedReason, setMissedReason] = useState<MissedReason>("calculation_mistake");

  useEffect(() => {
    const section = getParam(route, "section");
    if (section && OFFICIAL_SECTIONS.some((item) => item.id === section)) {
      setSelectedSection(section as SectionId);
      setSource("section");
    }
    const reason = getParam(route, "reason");
    if (reason && Object.keys(MISSED_REASON_LABELS).includes(reason)) {
      setMissedReason(reason as MissedReason);
      setSource("missedReason");
    }
  }, [route]);

  const missedCounts = useMemo(() => {
    const counts = new Map<MissedReason, number>();
    for (const record of state.answerHistory) {
      if (!record.isCorrect && record.missedReason) counts.set(record.missedReason, (counts.get(record.missedReason) ?? 0) + 1);
    }
    return counts;
  }, [state.answerHistory]);

  const subtopics = useMemo(() => {
    return Array.from(
      new Map(
        state.questions
          .filter((question) => question.sectionId === selectedSection)
          .map((question) => [question.subtopicId, question.subtopicName])
      ).entries()
    );
  }, [selectedSection, state.questions]);

  const startPractice = () => {
    const attempt = actions.createPracticeAttempt({
      source,
      sectionId: source === "section" || source === "weakArea" ? selectedSection : null,
      subtopicId: source === "section" && selectedSubtopic ? selectedSubtopic : null,
      missedReason: source === "missedReason" ? missedReason : null,
      feedbackMode,
      targetCount: source === "section" ? 10 : 12
    });
    if (attempt.questions.length > 0) navigate(`exam/${attempt.id}`);
  };

  return (
    <>
      <PageHeader
        eyebrow="Practice"
        title="Practice by Section"
        description="Choose an official section, a review mode, or a missed-reason category. Practice analytics stay separate from mock exam scoring."
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {stats.map((section) => (
            <button
              key={section.sectionId}
              className={`rounded-lg border bg-white p-4 text-left shadow-soft transition hover:-translate-y-0.5 dark:bg-slate-900 ${
                selectedSection === section.sectionId
                  ? "border-brand-600 ring-2 ring-brand-100 dark:border-sky-400 dark:ring-sky-950"
                  : "border-slate-200 dark:border-slate-800"
              }`}
              onClick={() => {
                setSelectedSection(section.sectionId);
                setSelectedSubtopic("");
                setSource("section");
              }}
            >
              <div className="text-sm font-semibold text-slate-500 dark:text-slate-400">{SECTION_BY_ID[section.sectionId].shortName}</div>
              <div className="mt-1 font-bold text-slate-950 dark:text-white">{section.sectionName}</div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Available</div>
                  <div className="font-semibold">{section.available}</div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Completed</div>
                  <div className="font-semibold">{section.completed}</div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Accuracy</div>
                  <div className="font-semibold">{percent(section.accuracy)}</div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Weakness</div>
                  <div className="font-semibold">{section.weaknessLevel}</div>
                </div>
              </div>
              <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">Last practiced: {formatDate(section.lastPracticedAt)}</div>
            </button>
          ))}
        </div>

        <Card className="h-fit p-5">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">Build a practice set</h2>
          <div className="mt-4 space-y-4">
            <div>
              <FieldLabel>Practice mode</FieldLabel>
              <div className="mt-2 flex flex-wrap gap-2">
                <Chip active={source === "section"} onClick={() => setSource("section")}>
                  Section
                </Chip>
                <Chip active={source === "missed"} onClick={() => setSource("missed")}>
                  Missed only
                </Chip>
                <Chip active={source === "bookmarked"} onClick={() => setSource("bookmarked")}>
                  Bookmarked
                </Chip>
                <Chip active={source === "lowConfidence"} onClick={() => setSource("lowConfidence")}>
                  Low confidence
                </Chip>
                <Chip active={source === "missedReason"} onClick={() => setSource("missedReason")}>
                  Missed reason
                </Chip>
              </div>
            </div>

            {source === "section" ? (
              <div>
                <FieldLabel>Subtopic</FieldLabel>
                <Select className="mt-2 w-full" value={selectedSubtopic} onChange={(event) => setSelectedSubtopic(event.target.value)}>
                  <option value="">All subtopics in {SECTION_BY_ID[selectedSection].shortName}</option>
                  {subtopics.map(([subtopicId, subtopicName]) => (
                    <option key={subtopicId} value={subtopicId}>
                      {subtopicName}
                    </option>
                  ))}
                </Select>
              </div>
            ) : null}

            {source === "missedReason" ? (
              <div>
                <FieldLabel>Missed reason</FieldLabel>
                <div className="mt-2 grid gap-2">
                  {Object.entries(MISSED_REASON_LABELS).map(([reason, label]) => {
                    const count = missedCounts.get(reason as MissedReason) ?? 0;
                    return (
                      <Chip
                        key={reason}
                        active={missedReason === reason}
                        className="justify-between rounded-md"
                        onClick={() => setMissedReason(reason as MissedReason)}
                      >
                        <span>{label}</span>
                        <span>{count}</span>
                      </Chip>
                    );
                  })}
                </div>
                {(missedCounts.get(missedReason) ?? 0) < 3 ? (
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    Small category. If there are not enough questions, try missed-only, comparison drills, or the related section.
                  </p>
                ) : null}
              </div>
            ) : null}

            <div>
              <FieldLabel>Feedback</FieldLabel>
              <div className="mt-2 flex gap-2">
                <Chip active={feedbackMode === "immediate"} onClick={() => setFeedbackMode("immediate")}>
                  Immediate
                </Chip>
                <Chip active={feedbackMode === "end"} onClick={() => setFeedbackMode("end")}>
                  End only
                </Chip>
              </div>
            </div>

            <Button className="w-full" onClick={startPractice}>
              Start practice
            </Button>
          </div>
        </Card>
      </div>

      {state.answerHistory.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No practice history yet"
            body="Start with a section set. Missed-reason practice will become useful after you review and tag incorrect answers."
          />
        </div>
      ) : null}
    </>
  );
}
