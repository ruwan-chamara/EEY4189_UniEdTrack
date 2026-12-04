const User = require("../models/User");
const Course = require("../models/Course");
const StudentGrade = require("../models/StudentGrade");
const StudentGpa = require("../models/StudentGpa");
const Notification = require("../models/Notification");
const HelpGuide = require("../models/HelpGuide");
const {
  calculateWeightedGpa,
  scoreToGrade,
  GRADE_POINTS,
} = require("../utils/gpaCalculator");
const { toCsv } = require("../utils/csvHelper");

function computePercentChange(currentCount, previousCount) {
  if (previousCount === 0) {
    return currentCount > 0 ? "+100% from last month" : "0% from last month";
  }
  const pct = Math.round(((currentCount - previousCount) / previousCount) * 100);
  const sign = pct > 0 ? "+" : "";
  return `${sign}${pct}% from last month`;
}

async function getOverviewStats(req, res, next) {
  try {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [
      totalUsers,
      totalUsersPrev,
      activeCourses,
      activeCoursesPrev,
      totalStudents,
      totalStudentsPrev,
      coordinators,
      coordinatorsPrev,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ createdAt: { $lt: startOfMonth } }),
      Course.countDocuments({ status: "Active" }),
      Course.countDocuments({ status: "Active", createdAt: { $lt: startOfMonth } }),
      User.countDocuments({ role: "Student" }),
      User.countDocuments({ role: "Student", createdAt: { $lt: startOfMonth } }),
      User.countDocuments({ role: "Coordinator" }),
      User.countDocuments({ role: "Coordinator", createdAt: { $lt: startOfMonth } }),
    ]);

    return res.json({
      stats: {
        totalUsers: {
          count: totalUsers,
          changeLabel: computePercentChange(totalUsers, totalUsersPrev),
        },
        activeCourses: {
          count: activeCourses,
          changeLabel: computePercentChange(activeCourses, activeCoursesPrev),
        },
        totalStudents: {
          count: totalStudents,
          changeLabel: computePercentChange(totalStudents, totalStudentsPrev),
        },
        coordinators: {
          count: coordinators,
          changeLabel: computePercentChange(coordinators, coordinatorsPrev),
        },
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function listStudentGpas(req, res, next) {
  try {
    const { search } = req.query;
    const filter = {};
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [
        { studentId: regex },
        { studentName: regex },
        { academicStatus: regex },
      ];
    }

    const records = await StudentGpa.find(filter).sort({ studentId: 1 }).lean();
    return res.json({ gpas: records });
  } catch (err) {
    return next(err);
  }
}

async function recalculateStudentGpa(req, res, next) {
  try {
    const { studentId } = req.params;
    const grades = await StudentGrade.find({ studentId }).lean();
    const existingGpa = await StudentGpa.findOne({ studentId }).lean();

    if (grades.length === 0 && !existingGpa) {
      return res
        .status(404)
        .json({ message: `No student records found for ${studentId}` });
    }

    let updated;
    if (grades.length > 0) {
      const calc = calculateWeightedGpa(grades);
      updated = await StudentGpa.findOneAndUpdate(
        { studentId },
        {
          $set: {
            studentName: grades[0].studentName,
            gpa: calc.gpa,
            totalCredits: calc.totalCredits,
            academicStatus: calc.academicStatus,
            lastCalculatedAt: new Date(),
          },
        },
        { new: true, upsert: true }
      ).lean();
    } else {
      updated = await StudentGpa.findOneAndUpdate(
        { studentId },
        { $set: { lastCalculatedAt: new Date() } },
        { new: true }
      ).lean();
    }

    return res.json({
      message: `GPA recalculated for ${studentId}`,
      gpaRecord: updated,
    });
  } catch (err) {
    return next(err);
  }
}

async function recalculateAllGpas(req, res, next) {
  try {
    const allGrades = await StudentGrade.find().lean();
    const grouped = new Map();
    for (const g of allGrades) {
      if (!grouped.has(g.studentId)) grouped.set(g.studentId, []);
      grouped.get(g.studentId).push(g);
    }

    const results = [];
    for (const [studentId, grades] of grouped.entries()) {
      const calc = calculateWeightedGpa(grades);
      const doc = await StudentGpa.findOneAndUpdate(
        { studentId },
        {
          $set: {
            studentName: grades[0].studentName,
            gpa: calc.gpa,
            totalCredits: calc.totalCredits,
            academicStatus: calc.academicStatus,
            lastCalculatedAt: new Date(),
          },
        },
        { new: true, upsert: true }
      ).lean();
      results.push(doc);
    }

    return res.json({
      message: `Recalculated GPA for ${results.length} students`,
      gpas: results,
    });
  } catch (err) {
    return next(err);
  }
}

async function upsertStudentGrade(req, res, next) {
  try {
    const { studentId } = req.params;
    const { studentName, courseCode, courseName, credits, score, grade, gradePoint, semester } =
      req.body;

    if (!courseCode) {
      return res.status(400).json({ message: "courseCode is required" });
    }

    let resolvedGrade = grade;
    let resolvedGradePoint = gradePoint;

    if (typeof score === "number" && !resolvedGrade) {
      const mapped = scoreToGrade(score);
      resolvedGrade = mapped.grade;
      if (typeof resolvedGradePoint !== "number") {
        resolvedGradePoint = mapped.gradePoint;
      }
    }

    if (!resolvedGrade) {
      return res.status(400).json({ message: "Either score or grade is required" });
    }

    if (typeof resolvedGradePoint !== "number") {
      resolvedGradePoint = GRADE_POINTS[resolvedGrade] ?? 0;
    }

    const existingGpa = await StudentGpa.findOne({ studentId }).lean();
    const resolvedStudentName =
      studentName || existingGpa?.studentName || studentId;

    const gradeDoc = await StudentGrade.findOneAndUpdate(
      { studentId, courseCode: courseCode.toUpperCase().trim() },
      {
        $set: {
          studentId,
          studentName: resolvedStudentName,
          courseCode: courseCode.toUpperCase().trim(),
          courseName: courseName || "",
          credits: credits || 3,
          score: typeof score === "number" ? score : 0,
          grade: resolvedGrade,
          gradePoint: resolvedGradePoint,
          semester: semester || "2024/25 Semester 1",
        },
      },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    const grades = await StudentGrade.find({ studentId }).lean();
    const calc = calculateWeightedGpa(grades);
    const gpaRecord = await StudentGpa.findOneAndUpdate(
      { studentId },
      {
        $set: {
          studentName: resolvedStudentName,
          gpa: calc.gpa,
          totalCredits: calc.totalCredits,
          academicStatus: calc.academicStatus,
          lastCalculatedAt: new Date(),
        },
      },
      { new: true, upsert: true }
    ).lean();

    return res.json({ grade: gradeDoc, gpaRecord });
  } catch (err) {
    return next(err);
  }
}

async function getAnalytics(req, res, next) {
  try {
    const gradeOrder = ["A", "B", "C", "D", "F"];
    const gradeCountsRaw = await StudentGrade.aggregate([
      { $group: { _id: "$grade", count: { $sum: 1 } } },
    ]);
    const gradeMap = new Map(gradeCountsRaw.map((g) => [g._id, g.count]));
    const gradeDistribution = gradeOrder.map((grade) => ({
      grade,
      count: gradeMap.get(grade) || 0,
    }));

    const gpas = await StudentGpa.find().lean();
    const total = gpas.length;

    const buckets = [
      { label: "> 3.7", test: (v) => v > 3.7 },
      { label: "3.1 - 3.7", test: (v) => v >= 3.1 && v <= 3.7 },
      { label: "2.0 - 3.09", test: (v) => v >= 2.0 && v < 3.1 },
      { label: "< 2.0", test: (v) => v < 2.0 },
    ];

    const gpaDistribution = buckets.map((bucket) => {
      const count = gpas.filter((g) => bucket.test(g.gpa)).length;
      const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
      return {
        name: `${bucket.label} (${percentage}%)`,
        band: bucket.label,
        count,
        value: percentage,
      };
    });

    return res.json({
      gradeDistribution,
      gpaDistribution,
      totalGrades: gradeDistribution.reduce((sum, g) => sum + g.count, 0),
      totalStudentsEvaluated: total,
    });
  } catch (err) {
    return next(err);
  }
}

async function generateReport(req, res, next) {
  try {
    const { type } = req.params;
    const format = (req.query.format || "json").toLowerCase();

    let reportTitle = "";
    let columns = [];
    let rows = [];
    let summary = {};

    if (type === "gpa-summary") {
      reportTitle = "GPA Summary Report";
      const gpas = await StudentGpa.find().sort({ gpa: -1 }).lean();
      columns = ["Student ID", "Student Name", "Department", "Total Credits", "GPA", "Academic Status"];
      rows = gpas.map((g) => ({
        "Student ID": g.studentId,
        "Student Name": g.studentName,
        Department: g.department,
        "Total Credits": g.totalCredits,
        GPA: g.gpa.toFixed(4),
        "Academic Status": g.academicStatus,
      }));
      const avgGpa =
        gpas.length > 0
          ? Number((gpas.reduce((s, r) => s + r.gpa, 0) / gpas.length).toFixed(4))
          : 0;
      summary = {
        totalStudents: gpas.length,
        averageGpa: avgGpa,
        deansListCount: gpas.filter((g) => g.academicStatus === "Dean's List").length,
        probationCount: gpas.filter((g) => g.academicStatus === "Probation").length,
      };
    } else if (type === "deans-list") {
      reportTitle = "Dean's List Report";
      const eligible = await StudentGpa.find({
        $or: [{ gpa: { $gte: 3.7 } }, { academicStatus: "Dean's List" }],
      })
        .sort({ gpa: -1 })
        .lean();
      columns = ["Student ID", "Student Name", "Department", "GPA", "Academic Status"];
      rows = eligible.map((g) => ({
        "Student ID": g.studentId,
        "Student Name": g.studentName,
        Department: g.department,
        GPA: g.gpa.toFixed(4),
        "Academic Status": g.academicStatus,
      }));
      summary = {
        eligibleStudents: eligible.length,
        thresholdGpa: 3.7,
      };
    } else if (type === "system-usage") {
      reportTitle = "System Usage Report";
      const [users, courses, unreadNotifications] = await Promise.all([
        User.find().sort({ lastLogin: -1 }).lean(),
        Course.find().lean(),
        Notification.countDocuments({ isRead: false }),
      ]);
      columns = ["Name", "Email", "Role", "Department", "Status", "Last Login"];
      rows = users.map((u) => ({
        Name: u.name,
        Email: u.email,
        Role: u.role,
        Department: u.department,
        Status: u.status,
        "Last Login": u.lastLogin ? new Date(u.lastLogin).toISOString().split("T")[0] : "Never",
      }));
      summary = {
        totalUsers: users.length,
        activeUsers: users.filter((u) => u.status === "Active").length,
        students: users.filter((u) => u.role === "Student").length,
        coordinators: users.filter((u) => u.role === "Coordinator").length,
        admins: users.filter((u) => u.role === "Admin").length,
        activeCourses: courses.filter((c) => c.status === "Active").length,
        unreadNotifications,
      };
    } else {
      return res.status(400).json({
        message: "Unknown report type. Expected gpa-summary, deans-list, or system-usage.",
      });
    }

    if (format === "csv") {
      const csvContent = toCsv(columns, rows);
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${type}-report.csv"`
      );
      return res.status(200).send(csvContent);
    }

    return res.json({
      type,
      title: reportTitle,
      generatedAt: new Date().toISOString(),
      summary,
      columns,
      rows,
    });
  } catch (err) {
    return next(err);
  }
}

async function globalSearch(req, res, next) {
  try {
    const q = (req.query.q || "").trim();
    if (!q) {
      return res.json({ users: [], courses: [], students: [], guides: [] });
    }

    const regex = new RegExp(q, "i");
    const [users, courses, students, guides] = await Promise.all([
      User.find({
        $or: [{ name: regex }, { email: regex }, { role: regex }, { department: regex }],
      })
        .select("-passwordHash")
        .limit(5)
        .lean(),
      Course.find({
        $or: [
          { courseCode: regex },
          { courseName: regex },
          { coordinatorName: regex },
          { department: regex },
        ],
      })
        .limit(5)
        .lean(),
      StudentGpa.find({
        $or: [{ studentId: regex }, { studentName: regex }, { academicStatus: regex }],
      })
        .limit(5)
        .lean(),
      HelpGuide.find({
        $or: [{ title: regex }, { summary: regex }],
      })
        .limit(5)
        .lean(),
    ]);

    return res.json({ users, courses, students, guides });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getOverviewStats,
  listStudentGpas,
  recalculateStudentGpa,
  recalculateAllGpas,
  upsertStudentGrade,
  getAnalytics,
  generateReport,
  globalSearch,
};
