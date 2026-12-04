const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Course = require("../models/Course");
const StudentGrade = require("../models/StudentGrade");
const StudentGpa = require("../models/StudentGpa");
const Notification = require("../models/Notification");
const SystemSetting = require("../models/SystemSetting");
const HelpGuide = require("../models/HelpGuide");
const SupportTicket = require("../models/SupportTicket");
const { calculateWeightedGpa } = require("./gpaCalculator");

async function seedIfEmpty() {
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    const adminPassHash = await bcrypt.hash("Admin@123", 10);
    const defaultPassHash = await bcrypt.hash("User@123", 10);

    const createdUsers = await User.insertMany([
      {
        name: "W.S. Dias",
        email: "admin@uniedtrack.com",
        passwordHash: adminPassHash,
        role: "Admin",
        title: "System Administrator",
        department: "Computer Engineering",
        status: "Active",
        lastLogin: new Date(),
      },
      {
        name: "R. Perera",
        email: "R.Perera@ousl.lk",
        passwordHash: defaultPassHash,
        role: "Student",
        title: "Undergraduate Student",
        department: "Computer Engineering",
        status: "Active",
        studentId: "s2205",
        lastLogin: new Date("2025-01-15T09:30:00Z"),
      },
      {
        name: "R. Peris",
        email: "R.Peris@ousl.lk",
        passwordHash: defaultPassHash,
        role: "Coordinator",
        title: "Course Coordinator",
        department: "Computer Engineering",
        status: "Active",
        lastLogin: new Date("2025-01-15T10:15:00Z"),
      },
      {
        name: "R. Silva",
        email: "R.Silva@ousl.lk",
        passwordHash: defaultPassHash,
        role: "Student",
        title: "Undergraduate Student",
        department: "Computer Engineering",
        status: "Active",
        studentId: "s2206",
        lastLogin: new Date("2025-01-15T11:00:00Z"),
      },
      {
        name: "R. Alwis",
        email: "R.Alwis@ousl.lk",
        passwordHash: defaultPassHash,
        role: "Coordinator",
        title: "Course Coordinator",
        department: "Computer Engineering",
        status: "Active",
        lastLogin: new Date("2025-01-15T12:00:00Z"),
      },
      {
        name: "Dr. Sarah Alwis",
        email: "S.Alwis@ousl.lk",
        passwordHash: defaultPassHash,
        role: "Coordinator",
        title: "Senior Coordinator",
        department: "Computer Engineering",
        status: "Active",
        lastLogin: new Date("2025-01-14T14:20:00Z"),
      },
      {
        name: "Dr. R.H. Perera",
        email: "RH.Perera@ousl.lk",
        passwordHash: defaultPassHash,
        role: "Coordinator",
        title: "Course Coordinator",
        department: "Computer Engineering",
        status: "Active",
        lastLogin: new Date("2025-01-14T16:40:00Z"),
      },
      {
        name: "R. Amarasekara",
        email: "R.Amarasekara@ousl.lk",
        passwordHash: defaultPassHash,
        role: "Student",
        title: "Undergraduate Student",
        department: "Computer Engineering",
        status: "Active",
        studentId: "s2201",
        lastLogin: new Date("2025-01-13T08:00:00Z"),
      },
      {
        name: "W.W.D. Perera",
        email: "WWD.Perera@ousl.lk",
        passwordHash: defaultPassHash,
        role: "Student",
        title: "Undergraduate Student",
        department: "Computer Engineering",
        status: "Active",
        studentId: "s2202",
        lastLogin: new Date("2025-01-13T09:10:00Z"),
      },
      {
        name: "A.A. Jayalath",
        email: "AA.Jayalath@ousl.lk",
        passwordHash: defaultPassHash,
        role: "Student",
        title: "Undergraduate Student",
        department: "Computer Engineering",
        status: "Active",
        studentId: "s2203",
        lastLogin: new Date("2025-01-12T10:20:00Z"),
      },
      {
        name: "S.L. Silva",
        email: "SL.Silva@ousl.lk",
        passwordHash: defaultPassHash,
        role: "Student",
        title: "Undergraduate Student",
        department: "Computer Engineering",
        status: "Active",
        studentId: "s2204",
        lastLogin: new Date("2025-01-12T11:30:00Z"),
      },
    ]);

    const sarah = createdUsers.find((u) => u.name === "Dr. Sarah Alwis");
    const rhPerera = createdUsers.find((u) => u.name === "Dr. R.H. Perera");

    if ((await Course.countDocuments()) === 0) {
      await Course.insertMany([
        {
          courseCode: "EEY4189",
          courseName: "Software Design",
          coordinatorId: sarah?._id || null,
          coordinatorName: "Dr. Sarah Alwis",
          studentCount: 45,
          department: "Computer Engineering",
          semester: "2024/25 Semester 1",
          credits: 4,
          status: "Active",
        },
        {
          courseCode: "EEI4641",
          courseName: "Database Systems",
          coordinatorId: sarah?._id || null,
          coordinatorName: "Dr. Sarah Alwis",
          studentCount: 38,
          department: "Computer Engineering",
          semester: "2024/25 Semester 1",
          credits: 3,
          status: "Active",
        },
        {
          courseCode: "MHZ4269",
          courseName: "Calculus II",
          coordinatorId: rhPerera?._id || null,
          coordinatorName: "Dr. R.H. Perera",
          studentCount: 52,
          department: "Computer Engineering",
          semester: "2024/25 Semester 1",
          credits: 3,
          status: "Active",
        },
        {
          courseCode: "EEX3265",
          courseName: "Computer Networks",
          coordinatorId: rhPerera?._id || null,
          coordinatorName: "Dr. R.H. Perera",
          studentCount: 38,
          department: "Computer Engineering",
          semester: "2024/25 Semester 1",
          credits: 3,
          status: "Active",
        },
      ]);
    }
  }

  if ((await StudentGrade.countDocuments()) === 0) {
    const sampleGrades = [
      // s2201 - R. Amarasekara -> Dean's List / Good Standing (~3.75)
      { studentId: "s2201", studentName: "R. Amarasekara", courseCode: "EEY4189", courseName: "Software Design", credits: 4, score: 88, grade: "A", gradePoint: 4.0 },
      { studentId: "s2201", studentName: "R. Amarasekara", courseCode: "EEI4641", courseName: "Database Systems", credits: 3, score: 82, grade: "B", gradePoint: 3.3 },
      { studentId: "s2201", studentName: "R. Amarasekara", courseCode: "MHZ4269", courseName: "Calculus II", credits: 3, score: 90, grade: "A", gradePoint: 4.0 },
      { studentId: "s2201", studentName: "R. Amarasekara", courseCode: "EEX3265", courseName: "Computer Networks", credits: 3, score: 85, grade: "A", gradePoint: 3.8 },

      // s2202 - W.W.D. Perera -> Dean's List (~3.90)
      { studentId: "s2202", studentName: "W.W.D. Perera", courseCode: "EEY4189", courseName: "Software Design", credits: 4, score: 93, grade: "A", gradePoint: 4.0 },
      { studentId: "s2202", studentName: "W.W.D. Perera", courseCode: "EEI4641", courseName: "Database Systems", credits: 3, score: 87, grade: "A", gradePoint: 3.7 },
      { studentId: "s2202", studentName: "W.W.D. Perera", courseCode: "MHZ4269", courseName: "Calculus II", credits: 3, score: 91, grade: "A", gradePoint: 4.0 },
      { studentId: "s2202", studentName: "W.W.D. Perera", courseCode: "EEX3265", courseName: "Computer Networks", credits: 3, score: 89, grade: "A", gradePoint: 3.9 },

      // s2203 - A.A. Jayalath -> Good Standing (~3.35)
      { studentId: "s2203", studentName: "A.A. Jayalath", courseCode: "EEY4189", courseName: "Software Design", credits: 4, score: 78, grade: "B", gradePoint: 3.2 },
      { studentId: "s2203", studentName: "A.A. Jayalath", courseCode: "EEI4641", courseName: "Database Systems", credits: 3, score: 85, grade: "A", gradePoint: 4.0 },
      { studentId: "s2203", studentName: "A.A. Jayalath", courseCode: "MHZ4269", courseName: "Calculus II", credits: 3, score: 74, grade: "B", gradePoint: 3.0 },
      { studentId: "s2203", studentName: "A.A. Jayalath", courseCode: "EEX3265", courseName: "Computer Networks", credits: 3, score: 76, grade: "B", gradePoint: 3.2 },

      // s2204 - S.L. Silva -> Dean's List (4.0000)
      { studentId: "s2204", studentName: "S.L. Silva", courseCode: "EEY4189", courseName: "Software Design", credits: 4, score: 96, grade: "A", gradePoint: 4.0 },
      { studentId: "s2204", studentName: "S.L. Silva", courseCode: "EEI4641", courseName: "Database Systems", credits: 3, score: 94, grade: "A", gradePoint: 4.0 },
      { studentId: "s2204", studentName: "S.L. Silva", courseCode: "MHZ4269", courseName: "Calculus II", credits: 3, score: 92, grade: "A", gradePoint: 4.0 },
      { studentId: "s2204", studentName: "S.L. Silva", courseCode: "EEX3265", courseName: "Computer Networks", credits: 3, score: 95, grade: "A", gradePoint: 4.0 },

      // s2205 - R. Perera -> Good Standing (~2.5385)
      { studentId: "s2205", studentName: "R. Perera", courseCode: "EEY4189", courseName: "Software Design", credits: 4, score: 71, grade: "B", gradePoint: 3.0 },
      { studentId: "s2205", studentName: "R. Perera", courseCode: "EEI4641", courseName: "Database Systems", credits: 3, score: 62, grade: "C", gradePoint: 2.0 },
      { studentId: "s2205", studentName: "R. Perera", courseCode: "MHZ4269", courseName: "Calculus II", credits: 3, score: 66, grade: "C", gradePoint: 2.0 },
      { studentId: "s2205", studentName: "R. Perera", courseCode: "EEX3265", courseName: "Computer Networks", credits: 3, score: 73, grade: "B", gradePoint: 3.0 },

      // s2206 - R. Silva -> Probation (~1.3846)
      { studentId: "s2206", studentName: "R. Silva", courseCode: "EEY4189", courseName: "Software Design", credits: 4, score: 58, grade: "C", gradePoint: 2.0 },
      { studentId: "s2206", studentName: "R. Silva", courseCode: "EEI4641", courseName: "Database Systems", credits: 3, score: 45, grade: "D", gradePoint: 1.0 },
      { studentId: "s2206", studentName: "R. Silva", courseCode: "MHZ4269", courseName: "Calculus II", credits: 3, score: 35, grade: "F", gradePoint: 0.0 },
      { studentId: "s2206", studentName: "R. Silva", courseCode: "EEX3265", courseName: "Computer Networks", credits: 3, score: 60, grade: "C", gradePoint: 2.0 },
    ];

    await StudentGrade.insertMany(sampleGrades);

    // Compute and insert StudentGpa records
    const byStudent = new Map();
    for (const g of sampleGrades) {
      if (!byStudent.has(g.studentId)) {
        byStudent.set(g.studentId, []);
      }
      byStudent.get(g.studentId).push(g);
    }

    const gpaDocs = [];
    for (const [studentId, grades] of byStudent.entries()) {
      const calc = calculateWeightedGpa(grades);
      gpaDocs.push({
        studentId,
        studentName: grades[0].studentName,
        department: "Computer Engineering",
        gpa: calc.gpa,
        totalCredits: calc.totalCredits,
        academicStatus: calc.academicStatus,
        lastCalculatedAt: new Date(),
      });
    }
    await StudentGpa.insertMany(gpaDocs);
  }

  if ((await Notification.countDocuments()) === 0) {
    await Notification.insertMany([
      {
        title: "Multiple Failed Login Attempts",
        message:
          "Multiple failed login attempts detected from IP 192.168.1.100. Account temporarily locked.",
        severity: "high",
        isRead: false,
        occurredAt: new Date("2024-01-14T14:20:00Z"),
      },
      {
        title: "System Maintenance Scheduled",
        message:
          "Scheduled maintenance on Sunday, February 18th from 2:00 AM to 6:00 AM.",
        severity: "low",
        isRead: false,
        occurredAt: new Date("2024-02-10T17:00:00Z"),
      },
      {
        title: "System Backup Completed",
        message:
          "Automated system backup completed successfully. 2.4 GB of data backed up.",
        severity: "medium",
        isRead: false,
        occurredAt: new Date("2024-02-12T09:00:00Z"),
      },
      {
        title: "Database Connection Issues",
        message:
          "Intermittent database connection issues detected. System performance may be affected.",
        severity: "high",
        isRead: false,
        occurredAt: new Date("2024-02-08T10:30:00Z"),
      },
    ]);
  }

  if ((await SystemSetting.countDocuments({ key: "global" })) === 0) {
    await SystemSetting.create({
      key: "global",
      systemName: "UniEdTrack",
      adminEmail: "admin@uniedtrack.com",
      passwordExpiryDays: 90,
      twoFactorEnabled: false,
      updatedBy: "W.S. Dias",
    });
  }

  if ((await HelpGuide.countDocuments()) === 0) {
    await HelpGuide.insertMany([
      {
        slug: "user-management-guide",
        title: "User Management Guide",
        summary: "Learn how to manage users, roles, and permissions.",
        category: "System Documentation",
        sections: [
          {
            heading: "Adding & Editing Users",
            body: "Navigate to User Management and click Add User to onboard Students, Coordinators, or Administrators. Assign the correct department and initial status (Active, Inactive, or Locked).",
          },
          {
            heading: "Roles & Access Control",
            body: "Admins have full access to system overview, user management, course assignments, reports, and global settings. Coordinators manage course grades and student issues.",
          },
          {
            heading: "Account Status & Security",
            body: "Lock or deactivate accounts immediately if suspicious login notifications appear in System Overview.",
          },
        ],
      },
      {
        slug: "grade-management",
        title: "Grade Management",
        summary: "Complete guide to grade computation and reporting.",
        category: "System Documentation",
        sections: [
          {
            heading: "GPA Computation Formula",
            body: "UniEdTrack computes weighted GPA by multiplying each course's credit weight by its earned grade point and dividing by total credits.",
          },
          {
            heading: "Academic Standing Thresholds",
            body: "Students with GPA >= 3.70 are placed on the Dean's List, 2.00 - 3.69 are in Good Standing, and < 2.00 are flagged as Probation.",
          },
          {
            heading: "Generating Reports",
            body: "Use the Reports tab in System Overview to generate and export GPA Summary, Dean's List, and System Usage reports as CSV or JSON.",
          },
        ],
      },
    ]);
  }

  if ((await SupportTicket.countDocuments()) === 0) {
    await SupportTicket.insertMany([
      {
        subject: "SMTP Relay Latency on Report Exports",
        category: "Technical",
        priority: "Medium",
        description: "Email notifications for scheduled GPA reports experienced a 3-minute delay during peak hours.",
        status: "In Progress",
        submittedBy: "W.S. Dias",
      },
    ]);
  }
}

module.exports = { seedIfEmpty };
