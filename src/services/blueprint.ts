import { MOCK_DURATION_SECONDS, OFFICIAL_SECTIONS } from "../data/sections";
import type {
  AnswerAttempt,
  AnyAttempt,
  AttemptQuestion,
  ConfidenceRating,
  MissedReason,
  MockExamAttempt,
  PracticeAttempt,
  PracticeSource,
  Question,
  SectionId,
  UserQuestionState
} from "../types";

const skillCycle = ["recall", "scenario", "application", "scenario", "calculation", "application"] as const;
const difficultyCycle = ["medium", "medium", "hard", "easy", "medium", "hard"] as const;

function id(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function hashString(input: string) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed: string) {
  let state = hashString(seed) || 1;
  return () => {
    state = Math.imul(1664525, state) + 1013904223;
    return (state >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], seed: string) {
  const random = seededRandom(seed);
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getQuestionState(states: Record<string, UserQuestionState>, questionId: string) {
  return states[questionId];
}

function samePositionPenalty(history: AnswerAttempt[], questionId: string, position: number) {
  return history.some(
    (record) => record.attemptMode === "mock" && record.questionId === questionId && record.position === position
  )
    ? 12
    : 0;
}

function recentMockPenalty(history: AnswerAttempt[], questionId: string) {
  const last = [...history].reverse().find((record) => record.attemptMode === "mock" && record.questionId === questionId);
  if (!last) return 0;
  const days = (Date.now() - new Date(last.createdAt).getTime()) / 86400000;
  if (days < 1) return 14;
  if (days < 7) return 8;
  if (days < 21) return 3;
  return 0;
}

function scoreQuestion(args: {
  question: Question;
  states: Record<string, UserQuestionState>;
  history: AnswerAttempt[];
  position: number;
  slotIndex: number;
  random: number;
}) {
  const state = getQuestionState(args.states, args.question.id);
  const exposure = state?.exposureCount ?? 0;
  const mockExposure = state?.mockExposureCount ?? 0;
  const skillTarget = skillCycle[args.slotIndex % skillCycle.length];
  const difficultyTarget = difficultyCycle[args.slotIndex % difficultyCycle.length];
  const skillPenalty = args.question.cognitiveSkill === skillTarget ? 0 : 2;
  const difficultyPenalty = args.question.difficulty === difficultyTarget ? 0 : 2;

  return (
    exposure * 10 +
    mockExposure * 6 +
    recentMockPenalty(args.history, args.question.id) +
    samePositionPenalty(args.history, args.question.id, args.position) +
    skillPenalty +
    difficultyPenalty +
    args.random
  );
}

function chooseForSection(args: {
  questions: Question[];
  states: Record<string, UserQuestionState>;
  history: AnswerAttempt[];
  sectionId: SectionId;
  count: number;
  seed: string;
  isScored: boolean;
  allowReuse: boolean;
  startSlot: number;
  excludeIds?: Set<string>;
}) {
  const random = seededRandom(args.seed);
  const sectionQuestions = args.questions.filter((question) => question.status === "active" && question.sectionId === args.sectionId);
  const activeQuestions = args.questions.filter((question) => question.status === "active");
  const excluded = args.excludeIds ?? new Set<string>();
  const source = (sectionQuestions.length > 0 ? sectionQuestions : activeQuestions).filter((question) => !excluded.has(question.id));
  const selected: Question[] = [];
  const used = new Set<string>();
  let warning: string | null = null;

  if (sectionQuestions.length === 0) {
    warning = `No active seed questions exist for ${args.sectionId}; using available questions so the demo flow can run.`;
  } else if (sectionQuestions.length < args.count) {
    warning = `Only ${sectionQuestions.length} active questions exist for ${args.sectionId}; demo mode will reuse questions until a larger bank is imported.`;
  }

  for (let i = 0; i < args.count; i += 1) {
    const pool = source.filter((question) => args.allowReuse || !used.has(question.id));
    const candidates = pool.length > 0 ? pool : source;
    const scored = candidates
      .map((question) => ({
        question,
        score: scoreQuestion({
          question,
          states: args.states,
          history: args.history,
          position: args.startSlot + i + 1,
          slotIndex: args.startSlot + i,
          random: random()
        })
      }))
      .sort((a, b) => a.score - b.score);
    const chosen = scored[0]?.question;
    if (!chosen) break;
    selected.push(chosen);
    used.add(chosen.id);
  }

  return { selected, warning };
}

function toAttemptQuestion(question: Question, position: number, isScored: boolean, isPretest: boolean): AttemptQuestion {
  return {
    placementId: id("placement"),
    questionId: question.id,
    questionVersion: question.version,
    position,
    sectionId: question.sectionId,
    isScored,
    isPretest,
    selectedAnswer: null,
    flagged: false,
    confidenceRating: null,
    personalNote: "",
    answeredAt: null,
    elapsedSeconds: 0
  };
}

function resequence(questions: AttemptQuestion[]) {
  return questions.map((question, index) => ({ ...question, position: index + 1 }));
}

function historicalMockPositions(history: AnswerAttempt[]) {
  const positions = new Map<string, Set<number>>();
  for (const record of history) {
    if (record.attemptMode !== "mock") continue;
    const questionPositions = positions.get(record.questionId) ?? new Set<number>();
    questionPositions.add(record.position);
    positions.set(record.questionId, questionPositions);
  }
  return positions;
}

function hasHistoricalPosition(positions: Map<string, Set<number>>, questionId: string, position: number) {
  return positions.get(questionId)?.has(position) ?? false;
}

function avoidHistoricalSamePositions(questions: AttemptQuestion[], history: AnswerAttempt[]) {
  const positions = historicalMockPositions(history);
  const arranged = resequence(questions);

  for (let index = 0; index < arranged.length; index += 1) {
    const currentPosition = index + 1;
    const current = arranged[index];
    if (!hasHistoricalPosition(positions, current.questionId, currentPosition)) continue;

    const swapIndex = arranged.findIndex((candidate, candidateIndex) => {
      if (candidateIndex <= index) return false;
      const candidatePosition = candidateIndex + 1;
      return (
        !hasHistoricalPosition(positions, candidate.questionId, currentPosition) &&
        !hasHistoricalPosition(positions, current.questionId, candidatePosition)
      );
    });

    if (swapIndex >= 0) {
      [arranged[index], arranged[swapIndex]] = [arranged[swapIndex], arranged[index]];
    }
  }

  return resequence(arranged);
}

export function buildMockExamAttempt(args: {
  mockExamNumber: 1 | 2 | 3 | 4 | 5;
  questions: Question[];
  states: Record<string, UserQuestionState>;
  history: AnswerAttempt[];
}): MockExamAttempt {
  const generatedSeed = `mock-${args.mockExamNumber}-${Date.now()}-${Math.random()}`;
  const activeCount = args.questions.filter((question) => question.status === "active").length;
  const allowReuse = activeCount < 175;
  const scoredQuestions: Question[] = [];
  const pretestQuestions: Question[] = [];
  const selectedIds = new Set<string>();
  let slot = 0;

  for (const section of OFFICIAL_SECTIONS) {
    const scored = chooseForSection({
      questions: args.questions,
      states: args.states,
      history: args.history,
      sectionId: section.id,
      count: section.scoredQuestions,
      seed: `${generatedSeed}-${section.id}-scored`,
      isScored: true,
      allowReuse,
      startSlot: slot,
      excludeIds: allowReuse ? undefined : selectedIds
    });
    scoredQuestions.push(...scored.selected);
    scored.selected.forEach((question) => selectedIds.add(question.id));
    slot += section.scoredQuestions;

    const pretest = chooseForSection({
      questions: args.questions,
      states: args.states,
      history: args.history,
      sectionId: section.id,
      count: section.pretestQuestions,
      seed: `${generatedSeed}-${section.id}-pretest`,
      isScored: false,
      allowReuse,
      startSlot: slot,
      excludeIds: allowReuse ? undefined : selectedIds
    });
    pretestQuestions.push(...pretest.selected);
    pretest.selected.forEach((question) => selectedIds.add(question.id));
    slot += section.pretestQuestions;
  }

  const mixed = shuffle(
    [
      ...scoredQuestions.map((question, index) => toAttemptQuestion(question, index + 1, true, false)),
      ...pretestQuestions.map((question, index) => toAttemptQuestion(question, scoredQuestions.length + index + 1, false, true))
    ],
    `${generatedSeed}-mix`
  );
  const arranged = avoidHistoricalSamePositions(mixed, args.history);

  const startedAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + MOCK_DURATION_SECONDS * 1000).toISOString();

  return {
    id: id("mock"),
    mode: "mock",
    mockExamNumber: args.mockExamNumber,
    status: "active",
    startedAt,
    updatedAt: startedAt,
    submittedAt: null,
    durationSeconds: MOCK_DURATION_SECONDS,
    expiresAt,
    currentIndex: 0,
    generatedSeed,
    blueprintWarning: allowReuse
      ? "Demo mode is using a small seed question bank, so questions may repeat. Import a larger bank for production-like exam variety."
      : null,
    questions: arranged.slice(0, 175)
  };
}

export function buildPracticeAttempt(args: {
  questions: Question[];
  states: Record<string, UserQuestionState>;
  history: AnswerAttempt[];
  source: PracticeSource;
  sectionId?: SectionId | null;
  subtopicId?: string | null;
  missedReason?: MissedReason | null;
  feedbackMode: "immediate" | "end";
  targetCount?: number;
}): PracticeAttempt {
  const activeQuestions = args.questions.filter((question) => question.status === "active");
  const missedQuestionIds = new Set(args.history.filter((record) => !record.isCorrect).map((record) => record.questionId));
  const missedReasonQuestionIds = new Set(
    args.history
      .filter((record) => !record.isCorrect && record.missedReason === args.missedReason)
      .map((record) => record.questionId)
  );
  const lowConfidenceIds = new Set(
    Object.values(args.states)
      .filter((state) => state.confidenceRating === "low")
      .map((state) => state.questionId)
  );
  const bookmarkedIds = new Set(Object.values(args.states).filter((state) => state.bookmarked).map((state) => state.questionId));

  let pool = activeQuestions;
  if (args.sectionId) pool = pool.filter((question) => question.sectionId === args.sectionId);
  if (args.subtopicId) pool = pool.filter((question) => question.subtopicId === args.subtopicId);

  if (args.source === "missed") {
    pool = pool.filter((question) => missedQuestionIds.has(question.id));
  } else if (args.source === "missedReason") {
    pool = pool.filter((question) => missedReasonQuestionIds.has(question.id));
  } else if (args.source === "bookmarked") {
    pool = pool.filter((question) => bookmarkedIds.has(question.id));
  } else if (args.source === "lowConfidence") {
    pool = pool.filter((question) => lowConfidenceIds.has(question.id));
  }

  const uniquePool = Array.from(new Map(pool.map((question) => [question.id, question])).values());
  const targetCount = args.targetCount ?? 10;
  const sorted = uniquePool
    .map((question, index) => ({
      question,
      score:
        (args.states[question.id]?.practiceExposureCount ?? 0) * 8 +
        (args.states[question.id]?.exposureCount ?? 0) * 2 +
        index / 100
    }))
    .sort((a, b) => a.score - b.score)
    .slice(0, targetCount)
    .map((entry) => entry.question);

  const now = new Date().toISOString();
  const warning =
    sorted.length === 0
      ? "No questions match this filter yet. Try a section set, missed questions only, or import a larger question bank."
      : sorted.length < Math.min(5, targetCount)
        ? "This category is small right now. The app will use the available questions and suggest nearby practice from analytics."
        : null;

  return {
    id: id("practice"),
    mode: "practice",
    source: args.source,
    feedbackMode: args.feedbackMode,
    status: "active",
    sectionId: args.sectionId ?? null,
    subtopicId: args.subtopicId ?? null,
    missedReason: args.missedReason ?? null,
    startedAt: now,
    updatedAt: now,
    submittedAt: null,
    currentIndex: 0,
    blueprintWarning: warning,
    questions: sorted.map((question, index) => toAttemptQuestion(question, index + 1, true, false))
  };
}

export function getAttemptTitle(attempt: AnyAttempt) {
  if (attempt.mode === "mock") return `Mock Exam ${attempt.mockExamNumber}`;
  if (attempt.source === "missedReason") return "Practice by Missed Reason";
  if (attempt.source === "bookmarked") return "Bookmarked Practice";
  if (attempt.source === "lowConfidence") return "Low-Confidence Practice";
  if (attempt.source === "missed") return "Missed Questions Practice";
  return "Section Practice";
}

export function confidenceScore(confidence: ConfidenceRating | null) {
  if (confidence === "high") return 3;
  if (confidence === "medium") return 2;
  if (confidence === "low") return 1;
  return null;
}
