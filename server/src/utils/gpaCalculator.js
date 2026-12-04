const GRADE_POINTS = {
  A: 4.0,
  B: 3.0,
  C: 2.0,
  D: 1.0,
  F: 0.0,
};

function scoreToGrade(score) {
  if (score >= 85) return { grade: "A", gradePoint: 4.0 };
  if (score >= 70) return { grade: "B", gradePoint: 3.0 };
  if (score >= 55) return { grade: "C", gradePoint: 2.0 };
  if (score >= 40) return { grade: "D", gradePoint: 1.0 };
  return { grade: "F", gradePoint: 0.0 };
}

function classifyAcademicStatus(gpa) {
  if (gpa >= 3.7) return "Dean's List";
  if (gpa >= 2.0) return "Good Standing";
  return "Probation";
}

function calculateWeightedGpa(grades) {
  if (!Array.isArray(grades) || grades.length === 0) {
    return { gpa: 0, totalCredits: 0, academicStatus: "Probation" };
  }

  let totalWeightedPoints = 0;
  let totalCredits = 0;

  for (const item of grades) {
    const credits = Number(item.credits) || 0;
    const gp =
      typeof item.gradePoint === "number"
        ? item.gradePoint
        : GRADE_POINTS[item.grade] ?? 0;

    if (credits > 0) {
      totalWeightedPoints += credits * gp;
      totalCredits += credits;
    }
  }

  const gpa =
    totalCredits > 0
      ? Number((totalWeightedPoints / totalCredits).toFixed(4))
      : 0;

  return {
    gpa,
    totalCredits,
    academicStatus: classifyAcademicStatus(gpa),
  };
}

module.exports = {
  GRADE_POINTS,
  scoreToGrade,
  classifyAcademicStatus,
  calculateWeightedGpa,
};
