import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { seedQuestions } from "../data/seedQuestions";
import { OFFICIAL_SECTIONS, SECTION_BY_ID } from "../data/sections";
import { buildMockExamAttempt, buildPracticeAttempt } from "./blueprint";
import type {
  AnswerAttempt,
  AnswerChoiceKey,
  AnyAttempt,
  AppState,
  AttemptQuestion,
  ConfidenceRating,
  ImportIssue,
  ImportReport,
  MissedReason,
  MockExamAttempt,
  PracticeAttempt,
  PracticeSource,
  Question,
  SectionId,
  UserQuestionState
} from "../types";

const STORAGE_KEY = "florida-220-exam-prep-state-v1";
const SCHEMA_VERSION = 1;
const FULL_BANK_TARGET_COUNT = 400;
const RUNTIME_QUESTION_BANK_URL = `${import.meta.env.BASE_URL}data/questionBank.json`;

type QuestionBankLoadStatus = "loading" | "ready" | "fallback";

interface QuestionBankLoadState {
  status: QuestionBankLoadStatus;
  message: string | null;
}

interface AppActions {
  setTheme: (theme: "light" | "dark") => void;
  resetProgress: () => void;
  toggleBookmark: (questionId: string) => void;
  updateQuestionNote: (questionId: string, note: string) => void;
  setQuestionConfidence: (questionId: string, confidence: ConfidenceRating | null) => void;
  createMockAttempt: (mockExamNumber: 1 | 2 | 3 | 4 | 5) => MockExamAttempt;
  createPracticeAttempt: (args: {
    source: PracticeSource;
    sectionId?: SectionId | null;
    subtopicId?: string | null;
    missedReason?: MissedReason | null;
    feedbackMode: "immediate" | "end";
    targetCount?: number;
  }) => PracticeAttempt;
  updateAttemptQuestion: (
    attemptId: string,
    placementId: string,
    updates: Partial<Pick<AttemptQuestion, "selectedAnswer" | "flagged" | "confidenceRating" | "personalNote" | "elapsedSeconds">>
  ) => void;
  setAttemptIndex: (attemptId: string, index: number) => void;
  completeAttempt: (attemptId: string) => void;
  updateAnswerReview: (
    answerAttemptId: string,
    updates: Partial<
      Pick<AnswerAttempt, "missedReason" | "missedReasonNote" | "personalReviewNote" | "needsFollowUpReview">
    >
  ) => void;
  resetAnalytics: () => void;
  importQuestions: (raw: string) => ImportReport;
  importProgress: (raw: string) => ImportReport;
  exportQuestionBank: () => string;
  exportProgress: () => string;
}

const AppStateContext = createContext<{
  state: AppState;
  actions: AppActions;
  questionBankStatus: QuestionBankLoadStatus;
  questionBankMessage: string | null;
} | null>(null);

function createQuestionState(questionId: string): UserQuestionState {
  return {
    questionId,
    bookmarked: false,
    exposureCount: 0,
    mockExposureCount: 0,
    practiceExposureCount: 0,
    correctCount: 0,
    missedCount: 0,
    lastSeenAt: null,
    lastMockExamNumber: null,
    lastPositionInMock: null,
    confidenceRating: null,
    personalNote: ""
  };
}

function defaultState(questionBank: Question[] = seedQuestions): AppState {
  const userQuestionStates = Object.fromEntries(questionBank.map((question) => [question.id, createQuestionState(question.id)]));
  return {
    schemaVersion: SCHEMA_VERSION,
    questions: questionBank,
    attempts: [],
    answerHistory: [],
    userQuestionStates,
    theme: "light",
    lastImportReport: null
  };
}

function storedQuestionCount() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return Array.isArray(parsed.questions) ? parsed.questions.length : 0;
  } catch {
    return 0;
  }
}

function initialQuestionBankLoadState(): QuestionBankLoadState {
  return storedQuestionCount() >= FULL_BANK_TARGET_COUNT ? { status: "ready", message: null } : { status: "loading", message: null };
}

function loadState(defaultQuestions: Question[] = seedQuestions): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState(defaultQuestions);
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const base = defaultState(defaultQuestions);
    const storedQuestions = Array.isArray(parsed.questions) ? parsed.questions : [];
    const questions = storedQuestions.length >= defaultQuestions.length ? (storedQuestions as Question[]) : base.questions;
    const states = { ...base.userQuestionStates, ...(parsed.userQuestionStates ?? {}) };
    for (const question of questions) {
      states[question.id] = states[question.id] ?? createQuestionState(question.id);
    }
    return {
      schemaVersion: parsed.schemaVersion ?? SCHEMA_VERSION,
      questions,
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      answerHistory: Array.isArray(parsed.answerHistory) ? parsed.answerHistory : [],
      userQuestionStates: states,
      theme: parsed.theme === "dark" ? "dark" : "light",
      lastImportReport: parsed.lastImportReport ?? null
    };
  } catch {
    return defaultState(defaultQuestions);
  }
}

function applyDefaultQuestionBank(current: AppState, questionBank: Question[]): AppState {
  const questions = current.questions.length >= questionBank.length ? current.questions : questionBank;
  const states = { ...current.userQuestionStates };
  for (const question of questions) {
    states[question.id] = states[question.id] ?? createQuestionState(question.id);
  }
  return {
    ...current,
    questions,
    userQuestionStates: states
  };
}

function questionById(questions: Question[], questionId: string) {
  return questions.find((question) => question.id === questionId) ?? null;
}

function findAttempt(attempts: AnyAttempt[], attemptId: string) {
  return attempts.find((attempt) => attempt.id === attemptId) ?? null;
}

function findPlacement(attempt: AnyAttempt, placementId: string) {
  return attempt.questions.find((question) => question.placementId === placementId) ?? null;
}

function answerRecordId(attemptId: string, placementId: string) {
  return `${attemptId}:${placementId}`;
}

function ensureState(states: Record<string, UserQuestionState>, questionId: string) {
  states[questionId] = states[questionId] ?? createQuestionState(questionId);
  return states[questionId];
}

function upsertAnswerRecord(args: {
  state: AppState;
  attempt: AnyAttempt;
  placement: AttemptQuestion;
  question: Question;
}) {
  const answerAttemptId = answerRecordId(args.attempt.id, args.placement.placementId);
  const existingIndex = args.state.answerHistory.findIndex((record) => record.answerAttemptId === answerAttemptId);
  const now = new Date().toISOString();
  const existing = existingIndex >= 0 ? args.state.answerHistory[existingIndex] : null;
  const isCorrect = args.placement.selectedAnswer === args.question.correctAnswer && args.placement.selectedAnswer !== null;
  const record: AnswerAttempt = {
    answerAttemptId,
    attemptId: args.attempt.id,
    attemptMode: args.attempt.mode,
    practiceSource: args.attempt.mode === "practice" ? args.attempt.source : null,
    mockExamNumber: args.attempt.mode === "mock" ? args.attempt.mockExamNumber : null,
    questionId: args.question.id,
    questionVersion: args.question.version,
    sectionId: args.question.sectionId,
    subtopicId: args.question.subtopicId,
    position: args.placement.position,
    isScored: args.placement.isScored,
    isPretest: args.placement.isPretest,
    selectedAnswer: args.placement.selectedAnswer,
    correctAnswer: args.question.correctAnswer,
    isCorrect,
    elapsedSeconds: args.placement.elapsedSeconds,
    confidenceRating: args.placement.confidenceRating,
    flagged: args.placement.flagged,
    missedReason: existing?.missedReason ?? null,
    missedReasonNote: existing?.missedReasonNote ?? null,
    personalReviewNote: existing?.personalReviewNote ?? args.placement.personalNote ?? null,
    reviewedAt: existing?.reviewedAt ?? null,
    needsFollowUpReview: existing?.needsFollowUpReview ?? false,
    answeredAt: args.placement.answeredAt,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now
  };

  if (existingIndex >= 0) {
    args.state.answerHistory[existingIndex] = record;
    return { record, created: false };
  }

  args.state.answerHistory.push(record);
  const userQuestionState = ensureState(args.state.userQuestionStates, args.question.id);
  userQuestionState.exposureCount += 1;
  if (args.attempt.mode === "mock") {
    userQuestionState.mockExposureCount += 1;
    userQuestionState.lastMockExamNumber = args.attempt.mockExamNumber;
    userQuestionState.lastPositionInMock = args.placement.position;
  } else {
    userQuestionState.practiceExposureCount += 1;
  }
  if (record.isScored && !record.isPretest && record.selectedAnswer !== null) {
    if (record.isCorrect) userQuestionState.correctCount += 1;
    else userQuestionState.missedCount += 1;
  }
  userQuestionState.lastSeenAt = now;
  userQuestionState.confidenceRating = args.placement.confidenceRating ?? userQuestionState.confidenceRating;
  userQuestionState.personalNote = args.placement.personalNote || userQuestionState.personalNote;
  return { record, created: true };
}

function cloneState(state: AppState): AppState {
  return {
    ...state,
    questions: [...state.questions],
    attempts: state.attempts.map((attempt) => ({
      ...attempt,
      questions: attempt.questions.map((question) => ({ ...question }))
    })) as AnyAttempt[],
    answerHistory: state.answerHistory.map((record) => ({ ...record })),
    userQuestionStates: Object.fromEntries(Object.entries(state.userQuestionStates).map(([key, value]) => [key, { ...value }]))
  };
}

function validateQuestion(input: unknown, index: number, existingIds: Set<string>): { question?: Question; issue?: ImportIssue } {
  if (!input || typeof input !== "object") return { issue: { index, message: "Record is not an object." } };
  const candidate = input as Partial<Question>;
  const requiredStrings: Array<keyof Question> = [
    "id",
    "sectionId",
    "subtopicId",
    "subtopicName",
    "stem",
    "correctAnswer",
    "correctAnswerExplanation",
    "keyConcept",
    "commonTrap",
    "studyTip"
  ];
  for (const field of requiredStrings) {
    if (typeof candidate[field] !== "string" || !String(candidate[field]).trim()) {
      return { issue: { index, id: candidate.id, message: `Missing or empty ${String(field)}.` } };
    }
  }
  if (existingIds.has(candidate.id!)) {
    return { issue: { index, id: candidate.id, message: "Duplicate question id in import file." } };
  }
  existingIds.add(candidate.id!);
  if (!OFFICIAL_SECTIONS.some((section) => section.id === candidate.sectionId)) {
    return { issue: { index, id: candidate.id, message: "Invalid official section id." } };
  }
  if (!["easy", "medium", "hard"].includes(String(candidate.difficulty))) {
    return { issue: { index, id: candidate.id, message: "Invalid difficulty." } };
  }
  if (!["recall", "scenario", "application", "calculation"].includes(String(candidate.cognitiveSkill))) {
    return { issue: { index, id: candidate.id, message: "Invalid cognitive skill." } };
  }
  const choices = candidate.choices as Question["choices"] | undefined;
  if (!choices || !["A", "B", "C", "D"].every((key) => typeof choices[key as AnswerChoiceKey] === "string" && choices[key as AnswerChoiceKey].trim())) {
    return { issue: { index, id: candidate.id, message: "Choices must include non-empty A, B, C, and D." } };
  }
  if (!["A", "B", "C", "D"].includes(String(candidate.correctAnswer))) {
    return { issue: { index, id: candidate.id, message: "Correct answer must be A, B, C, or D." } };
  }
  const wrong = candidate.wrongAnswerExplanations as Question["wrongAnswerExplanations"] | undefined;
  if (!wrong || !["A", "B", "C", "D"].every((key) => typeof wrong[key as AnswerChoiceKey] === "string" && wrong[key as AnswerChoiceKey].trim())) {
    return { issue: { index, id: candidate.id, message: "Wrong-answer explanations must include A, B, C, and D." } };
  }
  const section = SECTION_BY_ID[candidate.sectionId as SectionId];
  const now = new Date().toISOString();
  return {
    question: {
      id: candidate.id!,
      status: candidate.status === "draft" || candidate.status === "retired" ? candidate.status : "active",
      sectionId: candidate.sectionId as SectionId,
      sectionName: candidate.sectionName || section.name,
      subtopicId: candidate.subtopicId!,
      subtopicName: candidate.subtopicName!,
      relatedSection: candidate.relatedSection || section.name,
      relatedSubtopic: candidate.relatedSubtopic || candidate.subtopicName!,
      difficulty: candidate.difficulty as Question["difficulty"],
      cognitiveSkill: candidate.cognitiveSkill as Question["cognitiveSkill"],
      stem: candidate.stem!,
      choices,
      correctAnswer: candidate.correctAnswer as AnswerChoiceKey,
      correctAnswerExplanation: candidate.correctAnswerExplanation!,
      wrongAnswerExplanations: wrong,
      keyConcept: candidate.keyConcept!,
      commonTrap: candidate.commonTrap!,
      studyTip: candidate.studyTip!,
      tags: Array.isArray(candidate.tags) ? candidate.tags.filter((tag): tag is string => typeof tag === "string") : [],
      sourceRefs: Array.isArray(candidate.sourceRefs)
        ? candidate.sourceRefs.filter((ref): ref is string => typeof ref === "string")
        : [candidate.sectionId!],
      createdAt: candidate.createdAt || now,
      updatedAt: now,
      version: typeof candidate.version === "number" ? candidate.version : 1
    }
  };
}

function coerceQuestionRecords(parsed: unknown) {
  if (Array.isArray(parsed)) return parsed;
  if (parsed && typeof parsed === "object" && Array.isArray((parsed as { questions?: unknown }).questions)) {
    return (parsed as { questions: unknown[] }).questions;
  }
  throw new Error("Question import must be an array or an object with a questions array.");
}

function parseQuestionImport(raw: string) {
  return coerceQuestionRecords(JSON.parse(raw) as unknown);
}

function validateQuestionRecords(records: unknown[]) {
  const seen = new Set<string>();
  const valid: Question[] = [];
  const issues: ImportIssue[] = [];
  records.forEach((record, index) => {
    const result = validateQuestion(record, index, seen);
    if (result.question) valid.push(result.question);
    if (result.issue) issues.push(result.issue);
  });
  return { valid, issues };
}

async function fetchRuntimeQuestionBank() {
  const response = await fetch(RUNTIME_QUESTION_BANK_URL, { cache: "force-cache" });
  if (!response.ok) {
    throw new Error(`Question bank request failed with ${response.status}.`);
  }
  const records = coerceQuestionRecords((await response.json()) as unknown);
  const { valid, issues } = validateQuestionRecords(records);
  if (issues.length > 0) {
    throw new Error(`Runtime question bank has ${issues.length} validation issue${issues.length === 1 ? "" : "s"}.`);
  }
  return valid;
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());
  const [questionBankLoad, setQuestionBankLoad] = useState<QuestionBankLoadState>(() => initialQuestionBankLoadState());

  useEffect(() => {
    let cancelled = false;
    const hadFullLocalBank = state.questions.length >= FULL_BANK_TARGET_COUNT;

    fetchRuntimeQuestionBank()
      .then((questionBank) => {
        if (cancelled) return;
        setState((current) => applyDefaultQuestionBank(current, questionBank));
        setQuestionBankLoad({ status: "ready", message: null });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setQuestionBankLoad({
          status: hadFullLocalBank ? "ready" : "fallback",
          message: hadFullLocalBank
            ? null
            : `The full question bank could not be loaded from ${RUNTIME_QUESTION_BANK_URL}. The app is using the demo fallback until the asset is available. ${error instanceof Error ? error.message : ""}`.trim()
        });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    document.documentElement.classList.toggle("dark", state.theme === "dark");
  }, [state]);

  const actions = useMemo<AppActions>(
    () => ({
      setTheme(theme) {
        setState((current) => ({ ...current, theme }));
      },
      resetProgress() {
        setState((current) => ({
          ...defaultState(),
          questions: current.questions,
          userQuestionStates: Object.fromEntries(current.questions.map((question) => [question.id, createQuestionState(question.id)])),
          theme: current.theme
        }));
      },
      toggleBookmark(questionId) {
        setState((current) => {
          const next = cloneState(current);
          const questionState = ensureState(next.userQuestionStates, questionId);
          questionState.bookmarked = !questionState.bookmarked;
          return next;
        });
      },
      updateQuestionNote(questionId, note) {
        setState((current) => {
          const next = cloneState(current);
          ensureState(next.userQuestionStates, questionId).personalNote = note;
          return next;
        });
      },
      setQuestionConfidence(questionId, confidence) {
        setState((current) => {
          const next = cloneState(current);
          ensureState(next.userQuestionStates, questionId).confidenceRating = confidence;
          return next;
        });
      },
      createMockAttempt(mockExamNumber) {
        const attempt = buildMockExamAttempt({
          mockExamNumber,
          questions: state.questions,
          states: state.userQuestionStates,
          history: state.answerHistory
        });
        setState((current) => ({ ...current, attempts: [attempt, ...current.attempts] }));
        return attempt;
      },
      createPracticeAttempt(args) {
        const attempt = buildPracticeAttempt({
          questions: state.questions,
          states: state.userQuestionStates,
          history: state.answerHistory,
          ...args
        });
        setState((current) => ({ ...current, attempts: [attempt, ...current.attempts] }));
        return attempt;
      },
      updateAttemptQuestion(attemptId, placementId, updates) {
        setState((current) => {
          const next = cloneState(current);
          const attempt = findAttempt(next.attempts, attemptId);
          if (!attempt || attempt.status !== "active") return current;
          const placement = findPlacement(attempt, placementId);
          if (!placement) return current;
          Object.assign(placement, updates);
          if (updates.selectedAnswer !== undefined) {
            placement.answeredAt = new Date().toISOString();
          }
          attempt.updatedAt = new Date().toISOString();
          if (attempt.mode === "practice" && placement.selectedAnswer !== null) {
            const question = questionById(next.questions, placement.questionId);
            if (question) upsertAnswerRecord({ state: next, attempt, placement, question });
          }
          return next;
        });
      },
      setAttemptIndex(attemptId, index) {
        setState((current) => {
          const next = cloneState(current);
          const attempt = findAttempt(next.attempts, attemptId);
          if (!attempt) return current;
          attempt.currentIndex = Math.max(0, Math.min(index, attempt.questions.length - 1));
          attempt.updatedAt = new Date().toISOString();
          return next;
        });
      },
      completeAttempt(attemptId) {
        setState((current) => {
          const next = cloneState(current);
          const attempt = findAttempt(next.attempts, attemptId);
          if (!attempt || attempt.status === "completed") return current;
          attempt.status = "completed";
          attempt.submittedAt = new Date().toISOString();
          attempt.updatedAt = attempt.submittedAt;
          for (const placement of attempt.questions) {
            const question = questionById(next.questions, placement.questionId);
            if (question) upsertAnswerRecord({ state: next, attempt, placement, question });
          }
          return next;
        });
      },
      updateAnswerReview(answerAttemptIdToUpdate, updates) {
        setState((current) => {
          const next = cloneState(current);
          const record = next.answerHistory.find((item) => item.answerAttemptId === answerAttemptIdToUpdate);
          if (!record) return current;
          Object.assign(record, updates);
          record.reviewedAt = new Date().toISOString();
          record.updatedAt = record.reviewedAt;
          return next;
        });
      },
      resetAnalytics() {
        setState((current) => {
          const next = cloneState(current);
          next.attempts = [];
          next.answerHistory = [];
          for (const id of Object.keys(next.userQuestionStates)) {
            const s = next.userQuestionStates[id];
            s.exposureCount = 0;
            s.mockExposureCount = 0;
            s.practiceExposureCount = 0;
            s.correctCount = 0;
            s.missedCount = 0;
            s.lastSeenAt = null;
            s.lastMockExamNumber = null;
            s.lastPositionInMock = null;
          }
          return next;
        });
      },
      importQuestions(raw) {
        let report: ImportReport;
        try {
          const records = parseQuestionImport(raw);
          const { valid, issues } = validateQuestionRecords(records);
          report = { ok: issues.length === 0, imported: valid.length, rejected: issues.length, issues };
          setState((current) => {
            const next = cloneState(current);
            const byId = new Map(next.questions.map((question) => [question.id, question]));
            for (const question of valid) {
              byId.set(question.id, question);
              ensureState(next.userQuestionStates, question.id);
            }
            next.questions = Array.from(byId.values());
            next.lastImportReport = report;
            return next;
          });
        } catch (error) {
          report = {
            ok: false,
            imported: 0,
            rejected: 1,
            issues: [{ index: 0, message: error instanceof Error ? error.message : "Could not parse import." }]
          };
          setState((current) => ({ ...current, lastImportReport: report }));
        }
        return report;
      },
      importProgress(raw) {
        let report: ImportReport;
        try {
          const parsed = JSON.parse(raw) as Partial<AppState>;
          if (!Array.isArray(parsed.attempts) || !Array.isArray(parsed.answerHistory)) {
            throw new Error("Progress import must include attempts and answerHistory arrays.");
          }
          const importedHistory = parsed.answerHistory as AnswerAttempt[];
          setState((current) => ({
            ...current,
            attempts: parsed.attempts as AnyAttempt[],
            answerHistory: importedHistory,
            userQuestionStates: { ...current.userQuestionStates, ...(parsed.userQuestionStates ?? {}) },
            lastImportReport: { ok: true, imported: importedHistory.length, rejected: 0, issues: [] }
          }));
          report = { ok: true, imported: importedHistory.length, rejected: 0, issues: [] };
        } catch (error) {
          report = {
            ok: false,
            imported: 0,
            rejected: 1,
            issues: [{ index: 0, message: error instanceof Error ? error.message : "Could not parse progress import." }]
          };
          setState((current) => ({ ...current, lastImportReport: report }));
        }
        return report;
      },
      exportQuestionBank() {
        return JSON.stringify({ exportedAt: new Date().toISOString(), questions: state.questions }, null, 2);
      },
      exportProgress() {
        return JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            schemaVersion: state.schemaVersion,
            attempts: state.attempts,
            answerHistory: state.answerHistory,
            userQuestionStates: state.userQuestionStates
          },
          null,
          2
        );
      }
    }),
    [state]
  );

  if (questionBankLoad.status === "loading" && state.questions.length < FULL_BANK_TARGET_COUNT) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6 text-slate-900 dark:bg-slate-950 dark:text-white">
        <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 text-center shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Florida 2-20 Prep</div>
          <h1 className="mt-3 text-xl font-bold">Loading question bank</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Preparing the full 400-question bank before starting your dashboard.
          </p>
        </div>
      </div>
    );
  }

  return (
    <AppStateContext.Provider
      value={{
        state,
        actions,
        questionBankStatus: questionBankLoad.status,
        questionBankMessage: questionBankLoad.message
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const value = useContext(AppStateContext);
  if (!value) throw new Error("useAppState must be used inside AppStateProvider");
  return value;
}

export { answerRecordId };
