import { SECTION_BY_ID } from "./sections";
import type { AnswerChoiceKey, CognitiveSkill, Difficulty, Question, SectionId } from "../types";

const now = "2026-05-29T00:00:00.000Z";

function q(input: {
  id: string;
  sectionId: SectionId;
  subtopicName: string;
  difficulty: Difficulty;
  cognitiveSkill: CognitiveSkill;
  stem: string;
  choices: Record<AnswerChoiceKey, string>;
  correctAnswer: AnswerChoiceKey;
  explanations: Record<AnswerChoiceKey, string>;
  correctAnswerExplanation: string;
  keyConcept: string;
  commonTrap: string;
  studyTip: string;
  tags?: string[];
}): Question {
  const section = SECTION_BY_ID[input.sectionId];
  const subtopicId = input.subtopicName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return {
    id: input.id,
    status: "active",
    sectionId: input.sectionId,
    sectionName: section.name,
    subtopicId,
    subtopicName: input.subtopicName,
    relatedSection: section.name,
    relatedSubtopic: input.subtopicName,
    difficulty: input.difficulty,
    cognitiveSkill: input.cognitiveSkill,
    stem: input.stem,
    choices: input.choices,
    correctAnswer: input.correctAnswer,
    correctAnswerExplanation: input.correctAnswerExplanation,
    wrongAnswerExplanations: input.explanations,
    keyConcept: input.keyConcept,
    commonTrap: input.commonTrap,
    studyTip: input.studyTip,
    tags: input.tags ?? [],
    sourceRefs: [input.sectionId],
    createdAt: now,
    updatedAt: now,
    version: 1
  };
}

export const seedQuestions: Question[] = [
  q({
    id: "seed-prop-pol-001",
    sectionId: "GL-PROP-POLICIES",
    subtopicName: "Homeowners",
    difficulty: "medium",
    cognitiveSkill: "scenario",
    stem:
      "A homeowner wants broad coverage on the dwelling but understands personal property will still be covered for named perils. Which homeowners form most closely matches that need?",
    choices: {
      A: "HO-2",
      B: "HO-3",
      C: "HO-4",
      D: "HO-6"
    },
    correctAnswer: "B",
    correctAnswerExplanation:
      "HO-3 provides open-perils coverage on the dwelling with named-perils coverage for personal property unless endorsed otherwise.",
    explanations: {
      A: "HO-2 is a broad named-perils form for both dwelling and personal property, so it does not provide open-perils dwelling coverage.",
      B: "HO-3 is correct because it is the common special form with open-perils dwelling coverage and named-perils personal property coverage.",
      C: "HO-4 is renters insurance and does not cover a dwelling owned by the insured.",
      D: "HO-6 is designed for condominium unit owners, not a standard owner-occupied house."
    },
    keyConcept: "HO-3 special form coverage structure",
    commonTrap: "Confusing HO-2 broad named-perils coverage with HO-3 special form dwelling coverage.",
    studyTip: "Remember: HO-3 is special on the dwelling; HO-5 is broader because personal property is also open-perils."
  }),
  q({
    id: "seed-prop-pol-002",
    sectionId: "GL-PROP-POLICIES",
    subtopicName: "Dwelling",
    difficulty: "medium",
    cognitiveSkill: "application",
    stem:
      "A landlord wants the most open-perils dwelling coverage available under the dwelling policy program. Which form should the agent discuss first?",
    choices: {
      A: "DP-1",
      B: "DP-2",
      C: "DP-3",
      D: "HO-4"
    },
    correctAnswer: "C",
    correctAnswerExplanation:
      "DP-3 is the special dwelling form and is generally the broadest dwelling policy form because the dwelling is covered on an open-perils basis.",
    explanations: {
      A: "DP-1 is the basic form and is usually the narrowest dwelling policy option.",
      B: "DP-2 is broader than DP-1 but remains a named-perils form.",
      C: "DP-3 is correct because it is the special form with open-perils dwelling coverage.",
      D: "HO-4 is renters coverage and is not a dwelling policy for a landlord's building."
    },
    keyConcept: "DP-1 vs DP-2 vs DP-3",
    commonTrap: "Assuming DP-2 is the broadest because it is called broad form.",
    studyTip: "For dwelling forms, think basic, broad, special: DP-1, DP-2, DP-3."
  }),
  q({
    id: "seed-prop-con-001",
    sectionId: "GL-PROP-CONCEPTS",
    subtopicName: "Coinsurance",
    difficulty: "hard",
    cognitiveSkill: "calculation",
    stem:
      "A building is worth $500,000 and has an 80% coinsurance requirement. The insured carries $300,000 of insurance and has a covered partial loss of $100,000 with no deductible. How much will the insurer pay?",
    choices: {
      A: "$75,000",
      B: "$80,000",
      C: "$100,000",
      D: "$300,000"
    },
    correctAnswer: "A",
    correctAnswerExplanation:
      "Required insurance is $400,000. The insured carried $300,000, so the coinsurance ratio is 300,000 / 400,000 = 75%. The insurer pays 75% of the $100,000 loss, or $75,000.",
    explanations: {
      A: "$75,000 is correct because the insured carried only 75% of the required amount.",
      B: "$80,000 incorrectly applies the coinsurance percentage directly to the loss instead of comparing carried insurance to required insurance.",
      C: "$100,000 ignores the coinsurance penalty for underinsurance.",
      D: "$300,000 confuses the policy limit with the amount payable for this partial loss."
    },
    keyConcept: "Coinsurance penalty formula",
    commonTrap: "Using 80% of the loss instead of insurance carried divided by insurance required.",
    studyTip: "Use: carried / required x loss, then subtract any deductible."
  }),
  q({
    id: "seed-prop-con-002",
    sectionId: "GL-PROP-CONCEPTS",
    subtopicName: "Valuation",
    difficulty: "medium",
    cognitiveSkill: "calculation",
    stem:
      "A five-year-old roof would cost $18,000 to replace today. Depreciation is estimated at $6,000. What is the actual cash value?",
    choices: {
      A: "$6,000",
      B: "$12,000",
      C: "$18,000",
      D: "$24,000"
    },
    correctAnswer: "B",
    correctAnswerExplanation:
      "Actual cash value is replacement cost minus depreciation: $18,000 - $6,000 = $12,000.",
    explanations: {
      A: "$6,000 is only the depreciation amount.",
      B: "$12,000 is correct because ACV equals replacement cost less depreciation.",
      C: "$18,000 is replacement cost, not actual cash value.",
      D: "$24,000 adds depreciation instead of subtracting it."
    },
    keyConcept: "Actual cash value",
    commonTrap: "Treating replacement cost and actual cash value as the same settlement method.",
    studyTip: "ACV always asks what the property is worth after depreciation."
  }),
  q({
    id: "seed-prop-prov-001",
    sectionId: "GL-PROP-PROVISIONS",
    subtopicName: "Appraisal",
    difficulty: "medium",
    cognitiveSkill: "scenario",
    stem:
      "An insured and insurer agree that a covered fire occurred but disagree about the value of the damaged property. Which policy provision is designed to resolve that valuation dispute?",
    choices: {
      A: "Arbitration",
      B: "Appraisal",
      C: "Subrogation",
      D: "Assignment"
    },
    correctAnswer: "B",
    correctAnswerExplanation:
      "The appraisal clause is used to resolve disputes over the amount or value of a property loss.",
    explanations: {
      A: "Arbitration is a broader dispute resolution process and may be binding; the common property valuation provision is appraisal.",
      B: "Appraisal is correct because the dispute is about value, not whether coverage exists.",
      C: "Subrogation concerns the insurer's right to recover from a responsible third party after payment.",
      D: "Assignment concerns transferring policy rights and usually requires insurer consent."
    },
    keyConcept: "Appraisal vs arbitration",
    commonTrap: "Choosing arbitration whenever a dispute exists.",
    studyTip: "For property value disagreements, think appraisal."
  }),
  q({
    id: "seed-prop-prov-002",
    sectionId: "GL-PROP-PROVISIONS",
    subtopicName: "Other Insurance",
    difficulty: "hard",
    cognitiveSkill: "calculation",
    stem:
      "Two property policies cover the same $90,000 loss on a pro rata basis. Policy A has a $100,000 limit and Policy B has a $200,000 limit. How much should Policy A pay before deductibles?",
    choices: {
      A: "$30,000",
      B: "$45,000",
      C: "$60,000",
      D: "$90,000"
    },
    correctAnswer: "A",
    correctAnswerExplanation:
      "Policy A has one-third of the total available limits: $100,000 / $300,000. One-third of the $90,000 loss is $30,000.",
    explanations: {
      A: "$30,000 is correct because Policy A pays its proportional share based on limits.",
      B: "$45,000 incorrectly treats the two insurers as equal despite different limits.",
      C: "$60,000 is Policy B's pro rata share.",
      D: "$90,000 ignores the other insurance provision."
    },
    keyConcept: "Pro rata other insurance",
    commonTrap: "Using equal shares when the question asks for pro rata.",
    studyTip: "Pro rata follows limits; equal shares pays evenly until one limit is exhausted."
  }),
  q({
    id: "seed-cas-pol-001",
    sectionId: "GL-CAS-POLICIES",
    subtopicName: "CGL",
    difficulty: "medium",
    cognitiveSkill: "scenario",
    stem:
      "A business wants liability coverage that responds based on when an injury or damage occurs, even if the claim is reported later. Which CGL coverage trigger is being described?",
    choices: {
      A: "Claims-made",
      B: "Occurrence",
      C: "Retroactive date",
      D: "Claims reporting form"
    },
    correctAnswer: "B",
    correctAnswerExplanation:
      "An occurrence form is triggered by bodily injury or property damage that occurs during the policy period, even if reported after the policy expires.",
    explanations: {
      A: "Claims-made coverage is triggered by claims first made during the policy period, subject to retroactive date rules.",
      B: "Occurrence is correct because the timing of injury or damage is the trigger.",
      C: "A retroactive date is associated with claims-made coverage and limits how far back covered events can occur.",
      D: "Claims reporting form is not the standard CGL trigger being tested."
    },
    keyConcept: "CGL occurrence vs claims-made",
    commonTrap: "Focusing on when the lawsuit arrives instead of when the injury or damage occurred.",
    studyTip: "Occurrence asks when it happened; claims-made asks when the claim was made."
  }),
  q({
    id: "seed-cas-pol-002",
    sectionId: "GL-CAS-POLICIES",
    subtopicName: "BOP and CPP",
    difficulty: "medium",
    cognitiveSkill: "application",
    stem:
      "A small eligible retail store wants property and liability coverage in one simplified package. Which policy is usually designed for this need?",
    choices: {
      A: "Businessowners policy",
      B: "Commercial package policy",
      C: "Workers compensation policy",
      D: "Personal auto policy"
    },
    correctAnswer: "A",
    correctAnswerExplanation:
      "A businessowners policy packages property and liability coverage for many small and medium eligible businesses using a simplified structure.",
    explanations: {
      A: "A BOP is correct because it is a packaged property and liability solution for eligible smaller businesses.",
      B: "A CPP is flexible and modular, but it is usually more customized than a BOP.",
      C: "Workers compensation addresses employee work-related injuries, not a combined property and general liability package.",
      D: "A personal auto policy does not cover the store's business property and liability needs."
    },
    keyConcept: "CPP vs BOP",
    commonTrap: "Assuming every commercial package is a CPP.",
    studyTip: "BOP is simpler and eligibility-based; CPP is modular and more customizable."
  }),
  q({
    id: "seed-cas-con-001",
    sectionId: "GL-CAS-CONCEPTS",
    subtopicName: "Hazards",
    difficulty: "easy",
    cognitiveSkill: "scenario",
    stem:
      "An insured leaves expensive tools in an unlocked truck because he believes insurance will replace them if stolen. What type of hazard is this?",
    choices: {
      A: "Moral hazard",
      B: "Morale hazard",
      C: "Physical hazard",
      D: "Legal hazard"
    },
    correctAnswer: "B",
    correctAnswerExplanation:
      "A morale hazard is carelessness or indifference to loss because insurance exists.",
    explanations: {
      A: "Moral hazard involves dishonesty or intentional loss, not mere carelessness.",
      B: "Morale hazard is correct because the insured is indifferent to loss.",
      C: "A physical hazard is a physical condition that increases loss, such as faulty wiring.",
      D: "Legal hazard involves laws or legal conditions that increase loss frequency or severity."
    },
    keyConcept: "Moral vs morale hazard",
    commonTrap: "Missing the final e in morale; morale is attitude.",
    studyTip: "Moral is bad character; morale is careless attitude; physical is a tangible condition."
  }),
  q({
    id: "seed-cas-con-002",
    sectionId: "GL-CAS-CONCEPTS",
    subtopicName: "Negligence",
    difficulty: "medium",
    cognitiveSkill: "application",
    stem:
      "A customer slips on a spill that store employees knew about but failed to clean up. Which concept most directly supports the customer's liability claim?",
    choices: {
      A: "Insurable interest",
      B: "Negligence",
      C: "Abandonment",
      D: "Concealment"
    },
    correctAnswer: "B",
    correctAnswerExplanation:
      "Negligence involves failure to use reasonable care, which can create legal liability when it causes injury or damage.",
    explanations: {
      A: "Insurable interest concerns whether someone can insure property or a person, not whether they caused injury.",
      B: "Negligence is correct because the store may have breached a duty to keep the premises reasonably safe.",
      C: "Abandonment prevents an insured from giving damaged property to the insurer and demanding full payment.",
      D: "Concealment involves withholding material information, not failure to clean a known hazard."
    },
    keyConcept: "Negligence and liability",
    commonTrap: "Choosing an insurance contract term when the question asks about legal fault.",
    studyTip: "For liability, look for duty, breach, causation, and damages."
  }),
  q({
    id: "seed-cas-prov-001",
    sectionId: "GL-CAS-PROVISIONS",
    subtopicName: "Supplementary Payments",
    difficulty: "medium",
    cognitiveSkill: "recall",
    stem:
      "In many liability policies, defense costs and certain claim expenses paid in addition to the limit of liability are called what?",
    choices: {
      A: "Supplementary payments",
      B: "Deductibles",
      C: "Salvage values",
      D: "Proofs of loss"
    },
    correctAnswer: "A",
    correctAnswerExplanation:
      "Supplementary payments are additional payments such as defense costs or certain expenses described in the liability policy.",
    explanations: {
      A: "Supplementary payments is correct because the term refers to additional claim-related payments under liability coverage.",
      B: "A deductible is the insured's out-of-pocket share of a loss.",
      C: "Salvage value is the remaining value of damaged property.",
      D: "A proof of loss is a claim documentation requirement."
    },
    keyConcept: "Casualty supplementary payments",
    commonTrap: "Confusing defense expenses with the liability limit itself.",
    studyTip: "Supplementary means extra payments described by the policy."
  }),
  q({
    id: "seed-cas-prov-002",
    sectionId: "GL-CAS-PROVISIONS",
    subtopicName: "Notice of Claim",
    difficulty: "easy",
    cognitiveSkill: "application",
    stem:
      "After an accident that may lead to a liability claim, an insured should generally notify the insurer as soon as practical. Which policy area contains this requirement?",
    choices: {
      A: "Definitions",
      B: "Duties after loss or claim",
      C: "Declarations",
      D: "Liberalization"
    },
    correctAnswer: "B",
    correctAnswerExplanation:
      "The duties after loss or claim provisions explain what the insured must do, including giving prompt notice and cooperating with the insurer.",
    explanations: {
      A: "Definitions explain terms used in the policy but usually do not list claim duties.",
      B: "Duties after loss or claim is correct because notice and cooperation are insured responsibilities.",
      C: "Declarations identify basic policy information such as named insured, limits, and dates.",
      D: "Liberalization concerns broadening coverage without extra premium under stated conditions."
    },
    keyConcept: "Duties after claim",
    commonTrap: "Looking in declarations for behavior required after a loss.",
    studyTip: "When the question asks what the insured must do after a loss, think duties."
  }),
  q({
    id: "seed-stat-all-001",
    sectionId: "GL-STATUTES-ALL",
    subtopicName: "DFS and OIR",
    difficulty: "hard",
    cognitiveSkill: "application",
    stem:
      "Which Florida entity is primarily responsible for regulating insurance companies' financial condition and rates, while agent licensing is handled through the Department of Financial Services?",
    choices: {
      A: "Office of Insurance Regulation",
      B: "Florida Automobile Joint Underwriting Association",
      C: "Citizens Property Insurance Corporation",
      D: "Florida Workers Compensation Joint Underwriting Association"
    },
    correctAnswer: "A",
    correctAnswerExplanation:
      "The Office of Insurance Regulation regulates insurers, including financial oversight and many rate/form matters. DFS handles agent and agency services.",
    explanations: {
      A: "OIR is correct because it regulates insurance companies rather than serving as a residual market insurer.",
      B: "FAJUA is a residual auto market mechanism, not the insurer regulator.",
      C: "Citizens is Florida's property insurer of last resort, not the regulator.",
      D: "FWCJUA is a workers compensation residual market mechanism."
    },
    keyConcept: "DFS vs OIR",
    commonTrap: "Treating every Florida insurance entity as a regulator.",
    studyTip: "DFS is closely tied to agents and consumer services; OIR regulates insurers."
  }),
  q({
    id: "seed-stat-all-002",
    sectionId: "GL-STATUTES-ALL",
    subtopicName: "Admitted Carriers",
    difficulty: "medium",
    cognitiveSkill: "recall",
    stem:
      "An insurer authorized by Florida to transact insurance in the state is commonly described as what?",
    choices: {
      A: "A non-admitted carrier",
      B: "An admitted or authorized carrier",
      C: "An unauthorized entity",
      D: "A risk retention group only"
    },
    correctAnswer: "B",
    correctAnswerExplanation:
      "An admitted or authorized carrier has authority, commonly through a certificate of authority, to transact insurance in the state.",
    explanations: {
      A: "A non-admitted carrier is not admitted in the same way and is often associated with surplus lines rules.",
      B: "Admitted or authorized carrier is correct because the insurer is approved to transact insurance in Florida.",
      C: "An unauthorized entity lacks the required authority.",
      D: "A risk retention group is a specific type of entity, not the general term for an authorized insurer."
    },
    keyConcept: "Admitted vs non-admitted carriers",
    commonTrap: "Using surplus lines terms for ordinary authorized insurers.",
    studyTip: "Admitted and authorized point to permission to transact in the state."
  }),
  q({
    id: "seed-stat-gen-001",
    sectionId: "GL-STATUTES-GENERAL",
    subtopicName: "Citizens",
    difficulty: "medium",
    cognitiveSkill: "scenario",
    stem:
      "A Florida homeowner cannot obtain eligible property coverage in the voluntary market and seeks coverage through the state's property insurer of last resort. Which entity is most relevant?",
    choices: {
      A: "Citizens Property Insurance Corporation",
      B: "Florida Automobile Joint Underwriting Association",
      C: "Florida Workers Compensation Joint Underwriting Association",
      D: "Office of Financial Regulation"
    },
    correctAnswer: "A",
    correctAnswerExplanation:
      "Citizens Property Insurance Corporation serves as Florida's property insurer of last resort for eligible applicants.",
    explanations: {
      A: "Citizens is correct because the scenario involves property coverage unavailable in the voluntary market.",
      B: "FAJUA relates to auto insurance, not homeowners property.",
      C: "FWCJUA relates to workers compensation, not homeowners property.",
      D: "The Office of Financial Regulation oversees financial services providers, not residual property insurance."
    },
    keyConcept: "Citizens vs FAJUA vs FWCJUA",
    commonTrap: "Mixing up Florida residual market entities.",
    studyTip: "Citizens equals property; FAJUA equals auto; FWCJUA equals workers compensation."
  }),
  q({
    id: "seed-stat-gen-002",
    sectionId: "GL-STATUTES-GENERAL",
    subtopicName: "PIP",
    difficulty: "medium",
    cognitiveSkill: "application",
    stem:
      "A Florida personal auto question asks about required no-fault benefits for injuries from an auto accident. Which coverage is most directly involved?",
    choices: {
      A: "Collision",
      B: "Personal injury protection",
      C: "Comprehensive",
      D: "Garagekeepers"
    },
    correctAnswer: "B",
    correctAnswerExplanation:
      "Personal injury protection, or PIP, is the Florida no-fault coverage associated with injuries from auto accidents.",
    explanations: {
      A: "Collision covers damage to the covered auto from collision, not no-fault injury benefits.",
      B: "PIP is correct because it is the required no-fault injury coverage being tested.",
      C: "Comprehensive covers non-collision physical damage to the auto.",
      D: "Garagekeepers coverage applies to businesses that have customers' autos in their care."
    },
    keyConcept: "Florida PIP",
    commonTrap: "Confusing vehicle damage coverages with injury benefit coverages.",
    studyTip: "PIP is about people and injuries; collision and comprehensive are about auto physical damage."
  }),
  q({
    id: "seed-health-001",
    sectionId: "GL-STATUTES-HEALTH",
    subtopicName: "Health Provisions",
    difficulty: "medium",
    cognitiveSkill: "recall",
    stem:
      "In health insurance, which provision gives the policyholder a short period after delivery to review the policy and return it for a refund if not wanted?",
    choices: {
      A: "Grace period",
      B: "Free look",
      C: "Elimination period",
      D: "Waiver of premium"
    },
    correctAnswer: "B",
    correctAnswerExplanation:
      "The free look provision gives the policyholder time after delivery to review the policy and return it for a refund.",
    explanations: {
      A: "A grace period gives time to pay a late premium without immediate lapse.",
      B: "Free look is correct because it is the post-delivery review and return period.",
      C: "An elimination period is a waiting period before benefits begin.",
      D: "Waiver of premium waives premiums under stated conditions, often disability."
    },
    keyConcept: "Health policy free look",
    commonTrap: "Confusing free look with grace period.",
    studyTip: "Free look is for changing your mind; grace period is for late premiums."
  }),
  q({
    id: "seed-health-002",
    sectionId: "GL-STATUTES-HEALTH",
    subtopicName: "HMO and PPO",
    difficulty: "medium",
    cognitiveSkill: "application",
    stem:
      "A plan generally requires members to use a network and coordinate care through a primary care physician. Which plan type is most closely described?",
    choices: {
      A: "HMO",
      B: "PPO",
      C: "Indemnity plan",
      D: "Dread disease policy"
    },
    correctAnswer: "A",
    correctAnswerExplanation:
      "An HMO commonly emphasizes network-based care and primary care coordination.",
    explanations: {
      A: "HMO is correct because the question describes network use and primary care coordination.",
      B: "A PPO usually offers more flexibility to use preferred providers without the same gatekeeper structure.",
      C: "An indemnity plan is less network-centered than the description.",
      D: "A dread disease policy is limited coverage for specified diseases."
    },
    keyConcept: "HMO vs PPO",
    commonTrap: "Treating all managed care plans as identical.",
    studyTip: "HMO is usually tighter network coordination; PPO is usually more flexible provider choice."
  })
];
