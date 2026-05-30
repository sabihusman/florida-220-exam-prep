import type { MissedReason, OfficialSection, SectionId } from "../types";

export const OFFICIAL_SECTIONS: OfficialSection[] = [
  {
    id: "GL-PROP-POLICIES",
    name: "Types of Property Policies",
    shortName: "Property Policies",
    weight: 14,
    scoredQuestions: 22,
    pretestQuestions: 2,
    minimumBankQuestions: 56,
    subtopics: ["Homeowners", "Dwelling", "Commercial Property", "Inland Marine", "Flood"]
  },
  {
    id: "GL-PROP-CONCEPTS",
    name: "Property Insurance Terms and Related Concepts",
    shortName: "Property Concepts",
    weight: 9.5,
    scoredQuestions: 15,
    pretestQuestions: 2,
    minimumBankQuestions: 38,
    subtopics: ["Coinsurance", "Valuation", "Limits", "Deductibles", "Perils and Hazards"]
  },
  {
    id: "GL-PROP-PROVISIONS",
    name: "Property Policy Provisions and Contract Law",
    shortName: "Property Provisions",
    weight: 8,
    scoredQuestions: 13,
    pretestQuestions: 1,
    minimumBankQuestions: 32,
    subtopics: ["Appraisal", "Other Insurance", "Subrogation", "Duties After Loss", "Cancellation"]
  },
  {
    id: "GL-CAS-POLICIES",
    name: "Types of Casualty Policies, Bonds, and Related Terms",
    shortName: "Casualty Policies",
    weight: 15,
    scoredQuestions: 24,
    pretestQuestions: 2,
    minimumBankQuestions: 60,
    subtopics: ["CGL", "PAP", "BAP", "Workers Compensation", "BOP and CPP"]
  },
  {
    id: "GL-CAS-CONCEPTS",
    name: "Casualty Insurance Terms and Related Concepts",
    shortName: "Casualty Concepts",
    weight: 9.5,
    scoredQuestions: 15,
    pretestQuestions: 2,
    minimumBankQuestions: 38,
    subtopics: ["Negligence", "Liability", "Damages", "Hazards", "Occurrence"]
  },
  {
    id: "GL-CAS-PROVISIONS",
    name: "Casualty Policy Provisions",
    shortName: "Casualty Provisions",
    weight: 8,
    scoredQuestions: 13,
    pretestQuestions: 1,
    minimumBankQuestions: 32,
    subtopics: ["Supplementary Payments", "Other Insurance", "Subrogation", "Notice of Claim", "Exclusions"]
  },
  {
    id: "GL-STATUTES-ALL",
    name: "Florida Statutes, Rules, and Regulations Common to All Lines",
    shortName: "All-Lines Statutes",
    weight: 15,
    scoredQuestions: 24,
    pretestQuestions: 2,
    minimumBankQuestions: 60,
    subtopics: ["DFS and OIR", "Licensing", "Appointments", "Unfair Practices", "Admitted Carriers"]
  },
  {
    id: "GL-STATUTES-GENERAL",
    name: "Florida Statutes, Rules, and Regulations Pertinent to General Lines Insurance",
    shortName: "General Lines Law",
    weight: 15,
    scoredQuestions: 24,
    pretestQuestions: 2,
    minimumBankQuestions: 60,
    subtopics: ["Citizens", "FAJUA", "PIP", "Surplus Lines", "Wind and Sinkhole"]
  },
  {
    id: "GL-STATUTES-HEALTH",
    name: "Florida Statutes, Rules, and Regulations Pertinent to Health Insurance",
    shortName: "Health Statutes",
    weight: 6,
    scoredQuestions: 10,
    pretestQuestions: 1,
    minimumBankQuestions: 24,
    subtopics: ["Health Provisions", "Limited Policies", "Major Medical", "HMO and PPO", "Long-Term Care"]
  }
];

export const SECTION_BY_ID = OFFICIAL_SECTIONS.reduce(
  (acc, section) => {
    acc[section.id] = section;
    return acc;
  },
  {} as Record<SectionId, OfficialSection>
);

export const MISSED_REASON_LABELS: Record<MissedReason, string> = {
  unknown_concept: "I did not know the concept",
  confused_terms: "I confused two similar terms",
  misread_question: "I misread the question",
  changed_answer_incorrectly: "I changed my answer incorrectly",
  calculation_mistake: "I made a calculation mistake",
  guessed: "I guessed",
  ran_out_of_time: "I ran out of time",
  other: "Other"
};

export const MISSED_REASON_SHORT_LABELS: Record<MissedReason, string> = {
  unknown_concept: "Unknown concept",
  confused_terms: "Confused terms",
  misread_question: "Misread",
  changed_answer_incorrectly: "Changed answer",
  calculation_mistake: "Calculation",
  guessed: "Guessed",
  ran_out_of_time: "Ran out of time",
  other: "Other"
};

export const PASSING_PERCENT = 70;
export const MOCK_DURATION_SECONDS = 3 * 60 * 60;
