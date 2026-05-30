import { MISSED_REASON_LABELS, OFFICIAL_SECTIONS, SECTION_BY_ID } from "../data/sections";
import { confidenceScore } from "./blueprint";
import type {
  AnswerAttempt,
  AnyAttempt,
  AppState,
  MissedReason,
  MissedReasonStats,
  Question,
  SectionId,
  SectionStats
} from "../types";

export function getQuestionMap(questions: Question[]) {
  return new Map(questions.map((question) => [question.id, question]));
}

export function getAttemptScore(attempt: AnyAttempt, state: AppState) {
  const questionMap = getQuestionMap(state.questions);
  const scored = attempt.questions.filter((placement) => placement.isScored && !placement.isPretest);
  const answered = scored.filter((placement) => placement.selectedAnswer !== null);
  const correct = scored.filter((placement) => {
    const question = questionMap.get(placement.questionId);
    return question && placement.selectedAnswer === question.correctAnswer;
  });
  const percent = scored.length ? Math.round((correct.length / scored.length) * 100) : 0;
  return {
    total: scored.length,
    answered: answered.length,
    correct: correct.length,
    percent,
    passed: percent >= 70
  };
}

export function getSectionStats(state: AppState): SectionStats[] {
  return OFFICIAL_SECTIONS.map((section) => {
    const available = state.questions.filter((question) => question.status === "active" && question.sectionId === section.id).length;
    const records = state.answerHistory.filter(
      (record) => record.sectionId === section.id && record.isScored && !record.isPretest && record.selectedAnswer !== null
    );
    const correct = records.filter((record) => record.isCorrect).length;
    const completed = records.length;
    const accuracy = completed ? Math.round((correct / completed) * 100) : null;
    const confidenceValues: number[] = [];
    for (const record of records) {
      const value = confidenceScore(record.confidenceRating);
      if (value !== null) confidenceValues.push(value);
    }
    const avgConfidence = confidenceValues.length
      ? confidenceValues.reduce((sum, value) => sum + value, 0) / confidenceValues.length
      : null;
    const avgSeconds = records.length
      ? Math.round(records.reduce((sum, record) => sum + record.elapsedSeconds, 0) / records.length)
      : null;
    const lastPracticedAt =
      records
        .filter((record) => record.attemptMode === "practice")
        .map((record) => record.createdAt)
        .sort()
        .at(-1) ?? null;
    const weaknessLevel =
      completed < 5
        ? "Insufficient data"
        : (accuracy ?? 0) < 60 || (avgConfidence !== null && avgConfidence < 1.6)
          ? "High"
          : (accuracy ?? 0) < 75
            ? "Moderate"
            : "Low";
    const masteryStatus =
      completed < 20
        ? "Insufficient data"
        : (accuracy ?? 0) < 60
          ? "Needs Review"
          : (accuracy ?? 0) < 70
            ? "Developing"
            : (accuracy ?? 0) < 85
              ? "Exam Ready"
              : "Strong";
    return {
      sectionId: section.id,
      sectionName: section.name,
      available,
      completed,
      correct,
      accuracy,
      avgConfidence,
      avgSeconds,
      weaknessLevel,
      masteryStatus,
      lastPracticedAt
    };
  });
}

export function getWeakSections(state: AppState) {
  return getSectionStats(state)
    .map((section) => {
      const accuracyPenalty = section.accuracy === null ? 40 : 100 - section.accuracy;
      const confidencePenalty = section.avgConfidence === null ? 10 : (3 - section.avgConfidence) * 16;
      const timePenalty = section.avgSeconds === null ? 0 : Math.min(30, section.avgSeconds / 5);
      return { ...section, weaknessScore: accuracyPenalty + confidencePenalty + timePenalty };
    })
    .sort((a, b) => b.weaknessScore - a.weaknessScore);
}

export function getMissedReasonStats(state: AppState): MissedReasonStats[] {
  const counts = new Map<MissedReason | "untagged", number>();
  for (const record of state.answerHistory) {
    if (record.isCorrect || !record.isScored || record.isPretest) continue;
    const key = record.missedReason ?? "untagged";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const stats: MissedReasonStats[] = Object.entries(MISSED_REASON_LABELS).map(([reason, label]) => ({
    reason: reason as MissedReason,
    label,
    count: counts.get(reason as MissedReason) ?? 0
  }));
  stats.push({ reason: "untagged", label: "Untagged", count: counts.get("untagged") ?? 0 });
  return stats.sort((a, b) => b.count - a.count);
}

export function getMissedReasonBySection(state: AppState) {
  const rows: Array<{
    sectionId: SectionId;
    sectionName: string;
    topReason: MissedReason | "untagged" | null;
    topLabel: string;
    count: number;
  }> = [];
  for (const section of OFFICIAL_SECTIONS) {
    const counts = new Map<MissedReason | "untagged", number>();
    for (const record of state.answerHistory) {
      if (record.sectionId !== section.id || record.isCorrect || record.isPretest) continue;
      const key = record.missedReason ?? "untagged";
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const top = Array.from(counts.entries()).sort((a, b) => b[1] - a[1])[0];
    rows.push({
      sectionId: section.id,
      sectionName: section.shortName,
      topReason: top?.[0] ?? null,
      topLabel: top ? (top[0] === "untagged" ? "Untagged" : MISSED_REASON_LABELS[top[0]]) : "No missed data yet",
      count: top?.[1] ?? 0
    });
  }
  return rows;
}

export function getMissedReasonBySubtopic(state: AppState) {
  const questionMap = getQuestionMap(state.questions);
  const rows = new Map<string, { label: string; sectionId: SectionId; counts: Map<MissedReason | "untagged", number> }>();
  for (const record of state.answerHistory) {
    if (record.isCorrect || record.isPretest) continue;
    const question = questionMap.get(record.questionId);
    if (!question) continue;
    const key = `${record.sectionId}:${record.subtopicId}`;
    const row =
      rows.get(key) ??
      {
        label: question.subtopicName,
        sectionId: record.sectionId,
        counts: new Map<MissedReason | "untagged", number>()
      };
    const reason = record.missedReason ?? "untagged";
    row.counts.set(reason, (row.counts.get(reason) ?? 0) + 1);
    rows.set(key, row);
  }
  return Array.from(rows.values())
    .map((row) => {
      const top = Array.from(row.counts.entries()).sort((a, b) => b[1] - a[1])[0];
      return {
        sectionId: row.sectionId,
        sectionName: SECTION_BY_ID[row.sectionId].shortName,
        subtopicName: row.label,
        topReason: top?.[0] ?? "untagged",
        topLabel: top?.[0] === "untagged" ? "Untagged" : MISSED_REASON_LABELS[top?.[0] ?? "unknown_concept"],
        count: top?.[1] ?? 0
      };
    })
    .sort((a, b) => b.count - a.count);
}

export function getRecommendations(state: AppState) {
  const missed = getMissedReasonStats(state).filter((item) => item.reason !== "untagged" && item.count > 0);
  const recommendations: string[] = [];
  const add = (reason: MissedReason, text: string) => {
    if (missed.some((item) => item.reason === reason && item.count >= 2)) recommendations.push(text);
  };
  add("misread_question", "Slow the review pass and flag key words before choosing an answer.");
  add("calculation_mistake", "Start a calculation practice set and write each formula before solving.");
  add("confused_terms", "Use comparison drills for similar forms, entities, and policy provisions.");
  add("unknown_concept", "Return to foundational section practice before taking another full mock.");
  add("changed_answer_incorrectly", "Review answer changes and only switch when you can name the rule.");
  add("guessed", "Pair low-confidence practice with short review notes after each miss.");
  add("ran_out_of_time", "Use timed practice sets and check pacing every 25 questions.");

  if (recommendations.length === 0) {
    const weak = getWeakSections(state)[0];
    if (weak) recommendations.push(`Build more data in ${weak.sectionName}; this looks like the next useful practice area.`);
  }
  return recommendations;
}

export function getRecordsForAttempt(attemptId: string, history: AnswerAttempt[]) {
  return history.filter((record) => record.attemptId === attemptId).sort((a, b) => a.position - b.position);
}
