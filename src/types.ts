export type SectionId =
  | "GL-PROP-POLICIES"
  | "GL-PROP-CONCEPTS"
  | "GL-PROP-PROVISIONS"
  | "GL-CAS-POLICIES"
  | "GL-CAS-CONCEPTS"
  | "GL-CAS-PROVISIONS"
  | "GL-STATUTES-ALL"
  | "GL-STATUTES-GENERAL"
  | "GL-STATUTES-HEALTH";

export type QuestionStatus = "draft" | "active" | "retired";
export type Difficulty = "easy" | "medium" | "hard";
export type CognitiveSkill = "recall" | "scenario" | "application" | "calculation";
export type AnswerChoiceKey = "A" | "B" | "C" | "D";
export type ConfidenceRating = "low" | "medium" | "high";
export type AttemptStatus = "active" | "completed" | "abandoned";
export type AttemptMode = "mock" | "practice";
export type PracticeSource =
  | "section"
  | "missed"
  | "missedReason"
  | "bookmarked"
  | "lowConfidence"
  | "weakArea";
export type FeedbackMode = "immediate" | "end";

export type MissedReason =
  | "unknown_concept"
  | "confused_terms"
  | "misread_question"
  | "changed_answer_incorrectly"
  | "calculation_mistake"
  | "guessed"
  | "ran_out_of_time"
  | "other";

export interface OfficialSection {
  id: SectionId;
  name: string;
  shortName: string;
  weight: number;
  scoredQuestions: number;
  pretestQuestions: number;
  minimumBankQuestions: number;
  subtopics: string[];
}

export interface Question {
  id: string;
  status: QuestionStatus;
  sectionId: SectionId;
  sectionName: string;
  subtopicId: string;
  subtopicName: string;
  relatedSection: string;
  relatedSubtopic: string;
  difficulty: Difficulty;
  cognitiveSkill: CognitiveSkill;
  stem: string;
  choices: Record<AnswerChoiceKey, string>;
  correctAnswer: AnswerChoiceKey;
  correctAnswerExplanation: string;
  wrongAnswerExplanations: Record<AnswerChoiceKey, string>;
  keyConcept: string;
  commonTrap: string;
  studyTip: string;
  tags: string[];
  sourceRefs: string[];
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface AttemptQuestion {
  placementId: string;
  questionId: string;
  questionVersion: number;
  position: number;
  sectionId: SectionId;
  isScored: boolean;
  isPretest: boolean;
  selectedAnswer: AnswerChoiceKey | null;
  flagged: boolean;
  confidenceRating: ConfidenceRating | null;
  personalNote: string;
  answeredAt: string | null;
  elapsedSeconds: number;
}

export interface MockExamAttempt {
  id: string;
  mode: "mock";
  mockExamNumber: 1 | 2 | 3 | 4 | 5;
  status: AttemptStatus;
  startedAt: string;
  updatedAt: string;
  submittedAt: string | null;
  durationSeconds: number;
  expiresAt: string;
  currentIndex: number;
  generatedSeed: string;
  blueprintWarning: string | null;
  questions: AttemptQuestion[];
}

export interface PracticeAttempt {
  id: string;
  mode: "practice";
  source: PracticeSource;
  feedbackMode: FeedbackMode;
  status: AttemptStatus;
  sectionId: SectionId | null;
  subtopicId: string | null;
  missedReason: MissedReason | null;
  startedAt: string;
  updatedAt: string;
  submittedAt: string | null;
  currentIndex: number;
  blueprintWarning: string | null;
  questions: AttemptQuestion[];
}

export type AnyAttempt = MockExamAttempt | PracticeAttempt;

export interface AnswerAttempt {
  answerAttemptId: string;
  attemptId: string;
  attemptMode: AttemptMode;
  practiceSource: PracticeSource | null;
  mockExamNumber: number | null;
  questionId: string;
  questionVersion: number;
  sectionId: SectionId;
  subtopicId: string;
  position: number;
  isScored: boolean;
  isPretest: boolean;
  selectedAnswer: AnswerChoiceKey | null;
  correctAnswer: AnswerChoiceKey;
  isCorrect: boolean;
  elapsedSeconds: number;
  confidenceRating: ConfidenceRating | null;
  flagged: boolean;
  missedReason: MissedReason | null;
  missedReasonNote: string | null;
  personalReviewNote: string | null;
  reviewedAt: string | null;
  needsFollowUpReview: boolean;
  answeredAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserQuestionState {
  questionId: string;
  bookmarked: boolean;
  exposureCount: number;
  mockExposureCount: number;
  practiceExposureCount: number;
  correctCount: number;
  missedCount: number;
  lastSeenAt: string | null;
  lastMockExamNumber: number | null;
  lastPositionInMock: number | null;
  confidenceRating: ConfidenceRating | null;
  personalNote: string;
}

export interface ImportIssue {
  index: number;
  id?: string;
  message: string;
}

export interface ImportReport {
  ok: boolean;
  imported: number;
  rejected: number;
  issues: ImportIssue[];
}

export interface AppState {
  schemaVersion: number;
  questions: Question[];
  attempts: AnyAttempt[];
  answerHistory: AnswerAttempt[];
  userQuestionStates: Record<string, UserQuestionState>;
  theme: "light" | "dark";
  lastImportReport: ImportReport | null;
}

export interface SectionStats {
  sectionId: SectionId;
  sectionName: string;
  available: number;
  completed: number;
  correct: number;
  accuracy: number | null;
  avgConfidence: number | null;
  avgSeconds: number | null;
  weaknessLevel: "Low" | "Moderate" | "High" | "Insufficient data";
  masteryStatus: "Needs Review" | "Developing" | "Exam Ready" | "Strong" | "Insufficient data";
  lastPracticedAt: string | null;
}

export interface MissedReasonStats {
  reason: MissedReason | "untagged";
  label: string;
  count: number;
}
