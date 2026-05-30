import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const questionFile = path.join(root, "public", "data", "questionBank.json");
const targetCounts = {
  "GL-PROP-POLICIES": 56,
  "GL-PROP-CONCEPTS": 38,
  "GL-PROP-PROVISIONS": 32,
  "GL-CAS-POLICIES": 60,
  "GL-CAS-CONCEPTS": 38,
  "GL-CAS-PROVISIONS": 32,
  "GL-STATUTES-ALL": 60,
  "GL-STATUTES-GENERAL": 60,
  "GL-STATUTES-HEALTH": 24
};

const allowedSections = new Set(Object.keys(targetCounts));
const allowedDifficulty = new Set(["easy", "medium", "hard"]);
const allowedCognitiveSkill = new Set(["recall", "scenario", "application", "calculation"]);
const answerKeys = ["A", "B", "C", "D"];

function fail(message, details = undefined) {
  console.error(`Question validation failed: ${message}`);
  if (details) console.error(JSON.stringify(details, null, 2));
  process.exit(1);
}

const parsed = JSON.parse(fs.readFileSync(questionFile, "utf8"));
const questions = Array.isArray(parsed) ? parsed : parsed.questions;

if (!Array.isArray(questions)) fail("questionBank.json must be a Question[] or { questions: Question[] }.");
if (questions.length !== 400) fail(`expected 400 questions, found ${questions.length}.`);

const issues = [];
const ids = new Set();
const stems = new Set();
const counts = Object.fromEntries(Object.keys(targetCounts).map((sectionId) => [sectionId, 0]));
let cognitiveSkillCount = 0;
let cognitiveLevelCount = 0;

questions.forEach((question, index) => {
  if (!question || typeof question !== "object") {
    issues.push({ index, message: "Record is not an object." });
    return;
  }

  for (const field of [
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
  ]) {
    if (typeof question[field] !== "string" || !question[field].trim()) {
      issues.push({ index, id: question.id, message: `Missing or empty ${field}.` });
    }
  }

  if (question.cognitiveSkill !== undefined) cognitiveSkillCount += 1;
  if (question.cognitiveLevel !== undefined) cognitiveLevelCount += 1;

  if (ids.has(question.id)) issues.push({ index, id: question.id, message: "Duplicate question id." });
  else ids.add(question.id);

  const normalizedStem = typeof question.stem === "string" ? question.stem.trim().toLowerCase().replace(/\s+/g, " ") : "";
  if (normalizedStem) {
    if (stems.has(normalizedStem)) issues.push({ index, id: question.id, message: "Duplicate question stem." });
    else stems.add(normalizedStem);
  }

  if (!allowedSections.has(question.sectionId)) {
    issues.push({ index, id: question.id, message: `Invalid sectionId ${question.sectionId}.` });
  } else {
    counts[question.sectionId] += 1;
  }

  if (!allowedDifficulty.has(question.difficulty)) {
    issues.push({ index, id: question.id, message: `Invalid difficulty ${question.difficulty}.` });
  }

  if (!allowedCognitiveSkill.has(question.cognitiveSkill)) {
    issues.push({ index, id: question.id, message: `Invalid cognitiveSkill ${question.cognitiveSkill}.` });
  }

  if (!question.choices || typeof question.choices !== "object") {
    issues.push({ index, id: question.id, message: "Missing choices." });
  } else {
    for (const key of answerKeys) {
      if (typeof question.choices[key] !== "string" || !question.choices[key].trim()) {
        issues.push({ index, id: question.id, message: `Missing or empty choice ${key}.` });
      }
    }
  }

  if (!answerKeys.includes(question.correctAnswer)) {
    issues.push({ index, id: question.id, message: `Invalid correctAnswer ${question.correctAnswer}.` });
  }

  if (!question.wrongAnswerExplanations || typeof question.wrongAnswerExplanations !== "object") {
    issues.push({ index, id: question.id, message: "Missing wrongAnswerExplanations." });
  } else {
    for (const key of answerKeys) {
      if (typeof question.wrongAnswerExplanations[key] !== "string" || !question.wrongAnswerExplanations[key].trim()) {
        issues.push({ index, id: question.id, message: `Missing or empty wrongAnswerExplanations.${key}.` });
      }
    }
  }
});

const countIssues = Object.entries(targetCounts)
  .filter(([sectionId, expected]) => counts[sectionId] !== expected)
  .map(([sectionId, expected]) => ({ sectionId, expected, actual: counts[sectionId] }));

if (cognitiveLevelCount > 0) {
  issues.push({ index: -1, message: `Found ${cognitiveLevelCount} records using cognitiveLevel; use cognitiveSkill.` });
}

if (cognitiveSkillCount !== questions.length) {
  issues.push({ index: -1, message: `Expected cognitiveSkill on all ${questions.length} records, found ${cognitiveSkillCount}.` });
}

if (issues.length || countIssues.length) {
  fail("schema or section-count issues found.", {
    issueCount: issues.length,
    countIssues,
    firstIssues: issues.slice(0, 25)
  });
}

console.log(
  JSON.stringify(
    {
      ok: true,
      total: questions.length,
      cognitiveSkillCount,
      cognitiveLevelCount,
      sectionCounts: counts
    },
    null,
    2
  )
);
