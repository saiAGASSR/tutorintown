export interface MatchRequirementInput {
  classGrade: string;
  board: string;
  subjects: string[];
  teachingMode: string;
  city: string;
  locality: string;
  preferredDays: string[];
  timeSlots: string[];
  feeRangeMax?: number | null;
  feeUnit?: string;
  tutorGenderPref?: string | null;
  languagePref?: string | null;
}

export interface MatchTutorInput {
  id: string;
  referenceCode: string;
  fullName: string;
  gender: string;
  city: string;
  locality: string;
  reachableLocalities: string[];
  maxTravelKm: number;
  teachingModes: string[];
  subjects: string[];
  grades: string[];
  boards: string[];
  languages: string[];
  availableDays: string[];
  availableTimeSlots: string[];
  totalExpYears: number;
  internalMinFee?: number | null;
  expectedFeeMin?: number | null;
  feeUnit?: string;
  rating: number;
  status: string;
  placementCount?: number;
}

export interface ScoreBreakdown {
  subject: number;
  grade: number;
  mode: number;
  locality: number;
  board: number;
  availability: number;
  budget: number;
}

export interface TutorMatchEvaluation {
  tutorId: string;
  score: number;
  tier: "STRONG" | "GOOD" | "NEAR_MATCH";
  breakdown: ScoreBreakdown;
  reasons: string[];
  warnings: string[];
}

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function overlapCount(a: string[], b: string[]): number {
  const setB = new Set(b.map(normalize));
  return a.filter((item) => setB.has(normalize(item))).length;
}

/**
 * Computes a deterministic 100-point rule-based match score between a parent
 * tuition requirement and a tutor profile, prioritizing subject, grade,
 * mode, locality, board, schedule overlap, and fee compatibility.
 */
export function evaluateTutorMatch(
  requirement: MatchRequirementInput,
  tutor: MatchTutorInput
): TutorMatchEvaluation {
  const reasons: string[] = [];
  const warnings: string[] = [];

  // 1. Subject match (30 pts)
  const reqSubjects = requirement.subjects.map(normalize);
  const tutorSubjects = new Set(tutor.subjects.map(normalize));
  const matchedSubjects = reqSubjects.filter((s) => tutorSubjects.has(s));
  const subjectScore =
    reqSubjects.length > 0
      ? Math.round((matchedSubjects.length / reqSubjects.length) * 30)
      : 0;
  if (matchedSubjects.length === reqSubjects.length && reqSubjects.length > 0) {
    reasons.push("Covers all requested subjects");
  } else if (matchedSubjects.length > 0) {
    reasons.push(`Covers ${matchedSubjects.length}/${reqSubjects.length} subjects`);
    warnings.push("Partial subject coverage");
  } else {
    warnings.push("No direct subject match");
  }

  // 2. Class / Grade level (20 pts)
  const gradeMatched = tutor.grades
    .map(normalize)
    .includes(normalize(requirement.classGrade));
  const gradeScore = gradeMatched ? 20 : 0;
  if (gradeMatched) {
    reasons.push(`Teaches ${requirement.classGrade}`);
  } else {
    warnings.push(`Grade ${requirement.classGrade} not listed`);
  }

  // 3. Teaching Mode compatibility (15 pts)
  const tutorModes = new Set(tutor.teachingModes);
  const reqMode = requirement.teachingMode;
  let modeScore = 0;
  if (tutorModes.has(reqMode)) {
    modeScore = 15;
    reasons.push(`Available for ${reqMode.replace("_", " ").toLowerCase()}`);
  } else if (reqMode === "HYBRID" && (tutorModes.has("STUDENT_HOME") || tutorModes.has("ONLINE"))) {
    modeScore = 10;
    warnings.push("Supports partial hybrid mode");
  } else if (tutorModes.has("HYBRID")) {
    modeScore = 12;
    reasons.push("Supports hybrid teaching");
  } else {
    warnings.push("Teaching mode mismatch");
  }

  // 4. Locality / Travel reachability (15 pts)
  let localityScore = 0;
  const reqLoc = normalize(requirement.locality);
  const tutorLoc = normalize(tutor.locality);
  const reachable = new Set(tutor.reachableLocalities.map(normalize));
  if (reqMode === "ONLINE") {
    localityScore = 15;
    reasons.push("Online mode removes travel barrier");
  } else if (reqLoc === tutorLoc) {
    localityScore = 15;
    reasons.push(`Based directly in ${requirement.locality}`);
  } else if (reachable.has(reqLoc)) {
    localityScore = 12;
    reasons.push(`Reaches ${requirement.locality} (${tutor.maxTravelKm} km radius)`);
  } else if (normalize(requirement.city) === normalize(tutor.city)) {
    localityScore = 5;
    warnings.push(`Located in ${tutor.locality} (confirm travel distance)`);
  } else {
    warnings.push("Different city");
  }

  // 5. Academic Board match (10 pts)
  const boardMatched = tutor.boards
    .map(normalize)
    .includes(normalize(requirement.board));
  const boardScore = boardMatched ? 10 : 0;
  if (boardMatched) {
    reasons.push(`Experienced with ${requirement.board}`);
  } else {
    warnings.push(`${requirement.board} board not explicitly listed`);
  }

  // 6. Schedule overlap (5 pts)
  const dayHits = overlapCount(requirement.preferredDays, tutor.availableDays);
  const slotHits = overlapCount(requirement.timeSlots, tutor.availableTimeSlots);
  let availabilityScore = 0;
  if (dayHits > 0 && slotHits > 0) {
    availabilityScore = 5;
    reasons.push("Matching days & time slots");
  } else if (dayHits > 0 || slotHits > 0) {
    availabilityScore = 3;
    warnings.push("Partial schedule overlap");
  } else if (requirement.preferredDays.length === 0 && requirement.timeSlots.length === 0) {
    availabilityScore = 3;
  } else {
    warnings.push("Time slot confirmation needed");
  }

  // 7. Fee / Budget compatibility (5 pts)
  let budgetScore = 3;
  const tutorFloor = tutor.internalMinFee ?? tutor.expectedFeeMin ?? null;
  if (requirement.feeRangeMax && tutorFloor && requirement.feeUnit === tutor.feeUnit) {
    if (tutorFloor <= requirement.feeRangeMax) {
      budgetScore = 5;
      reasons.push("Within parent budget range");
    } else {
      budgetScore = 0;
      warnings.push("Minimum fee above parent budget");
    }
  }

  // Non-scoring preference advisory warnings
  if (
    requirement.tutorGenderPref &&
    requirement.tutorGenderPref !== "No Preference" &&
    normalize(requirement.tutorGenderPref) !== normalize(tutor.gender)
  ) {
    warnings.push(`Preference mismatch (requested ${requirement.tutorGenderPref})`);
  }

  if (
    requirement.languagePref &&
    requirement.languagePref !== "Any" &&
    !tutor.languages.map(normalize).includes(normalize(requirement.languagePref))
  ) {
    warnings.push(`Preferred language ${requirement.languagePref} not listed`);
  }

  const score = Math.min(
    100,
    subjectScore +
      gradeScore +
      modeScore +
      localityScore +
      boardScore +
      availabilityScore +
      budgetScore
  );

  const tier: TutorMatchEvaluation["tier"] =
    score >= 75 ? "STRONG" : score >= 50 ? "GOOD" : "NEAR_MATCH";

  return {
    tutorId: tutor.id,
    score,
    tier,
    breakdown: {
      subject: subjectScore,
      grade: gradeScore,
      mode: modeScore,
      locality: localityScore,
      board: boardScore,
      availability: availabilityScore,
      budget: budgetScore,
    },
    reasons,
    warnings,
  };
}
