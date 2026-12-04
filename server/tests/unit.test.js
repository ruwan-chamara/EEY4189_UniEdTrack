const test = require("node:test");
const assert = require("node:assert/strict");

const {
  scoreToGrade,
  classifyAcademicStatus,
  calculateWeightedGpa,
} = require("../src/utils/gpaCalculator");
const { toCsv } = require("../src/utils/csvHelper");

test("scoreToGrade maps scores accurately", () => {
  assert.deepEqual(scoreToGrade(92), { grade: "A", gradePoint: 4.0 });
  assert.deepEqual(scoreToGrade(75), { grade: "B", gradePoint: 3.0 });
  assert.deepEqual(scoreToGrade(60), { grade: "C", gradePoint: 2.0 });
  assert.deepEqual(scoreToGrade(45), { grade: "D", gradePoint: 1.0 });
  assert.deepEqual(scoreToGrade(30), { grade: "F", gradePoint: 0.0 });
});

test("classifyAcademicStatus classifies GPA thresholds", () => {
  assert.equal(classifyAcademicStatus(3.75), "Dean's List");
  assert.equal(classifyAcademicStatus(3.7), "Dean's List");
  assert.equal(classifyAcademicStatus(2.85), "Good Standing");
  assert.equal(classifyAcademicStatus(2.0), "Good Standing");
  assert.equal(classifyAcademicStatus(1.99), "Probation");
});

test("calculateWeightedGpa computes credit-weighted average", () => {
  const result = calculateWeightedGpa([
    { credits: 4, grade: "A", gradePoint: 4.0 },
    { credits: 2, grade: "B", gradePoint: 3.0 },
  ]);
  assert.equal(result.totalCredits, 6);
  assert.equal(result.gpa, 3.6667);
  assert.equal(result.academicStatus, "Good Standing");
});

test("toCsv escapes commas, quotes, and newlines", () => {
  const csv = toCsv(["Name", "Note"], [
    { Name: "Dias, W.S.", Note: 'Said "hello"' },
  ]);
  assert.equal(csv, 'Name,Note\r\n"Dias, W.S.","Said ""hello"""');
});
