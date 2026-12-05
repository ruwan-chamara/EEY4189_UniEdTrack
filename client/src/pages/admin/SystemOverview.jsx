
import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  ResponsiveContainer,
} from "recharts";

import "./systemoverview.css";
import "../../styles/admin/admin-modals.css";

// Chart colours
const COLORS = ["#6b7fd7", "#9aa7ff", "#c7ceff", "#8896ff"];

// Temporary dashboard statistics
const initialStats = {
  totalUsers: { count: 1247, changeLabel: "+12% from last month" },
  activeCourses: { count: 24, changeLabel: "+3% from last month" },
  totalStudents: { count: 1089, changeLabel: "+8% from last month" },
  coordinators: { count: 18, changeLabel: "0% from last month" },
};

// Temporary student GPA records
const initialGpaRows = [
  {
    _id: "1",
    studentId: "s2201",
    studentName: "R. Amarasekara",
    gpa: 3.8012,
    academicStatus: "Good Standing",
  },
  {
    _id: "2",
    studentId: "s2202",
    studentName: "W.W.D. Perera",
    gpa: 3.9015,
    academicStatus: "Dean's List",
  },
  {
    _id: "3",
    studentId: "s2203",
    studentName: "A.A. Jayalath",
    gpa: 3.7012,
    academicStatus: "Good Standing",
  },
  {
    _id: "4",
    studentId: "s2204",
    studentName: "S.L. Silva",
    gpa: 4.0018,
    academicStatus: "Dean's List",
  },
];

// Temporary analytics data
const gradeDistribution = [
  { grade: "A", count: 120 },
  { grade: "B", count: 250 },
  { grade: "C", count: 180 },
  { grade: "D", count: 80 },
];

const gpaDistribution = [
  { name: "3.5 - 4.0", value: 35 },
  { name: "3.0 - 3.49", value: 30 },
  { name: "2.0 - 2.99", value: 25 },
  { name: "Below 2.0", value: 10 },
];

// Temporary notifications
const initialNotifications = [
  {
    _id: "1",
    title: "New Student Registration",
    message: "25 new students have registered in the system.",
    severity: "info",
    isRead: false,
    createdAt: "2026-12-05T10:30:00",
  },
  {
    _id: "2",
    title: "Course Update",
    message: "A course has been updated successfully.",
    severity: "success",
    isRead: false,
    createdAt: "2026-12-04T14:20:00",
  },
  {
    _id: "3",
    title: "System Reminder",
    message: "Please review the latest student GPA records.",
    severity: "warning",
    isRead: true,
    createdAt: "2026-12-03T09:15:00",
  },
];

// Format notification date and time
function formatDateTime(date) {
  if (!date) return "";

  return new Date(date).toLocaleString();
}

// Main System Overview component
const SystemOverview = () => {
  // Dashboard tab selection
  const [activeTab, setActiveTab] = useState("manage");

  // Dashboard data
  const [stats] = useState(initialStats);
  const [gpaRows, setGpaRows] = useState(initialGpaRows);
  const [notifications, setNotifications] = useState(initialNotifications);

  // Feedback message
  const [feedback, setFeedback] = useState(null);

  // GPA recalculation state
  const [recalcTarget, setRecalcTarget] = useState("");

  // Report preview state
  const [reportModal, setReportModal] = useState(null);

  // Report generation using temporary frontend data
  const handleGenerateReport = (type) => {
    let report;

    if (type === "gpa-summary") {
      report = {
        type,
        title: "GPA Summary Report",
        columns: ["Student ID", "Student Name", "GPA", "Academic Status"],
        rows: gpaRows.map((student) => ({
          "Student ID": student.studentId,
          "Student Name": student.studentName,
          GPA: student.gpa.toFixed(4),
          "Academic Status": student.academicStatus,
        })),
      };
    } else if (type === "deans-list") {
      report = {
        type,
        title: "Dean's List Report",
        columns: ["Student ID", "Student Name", "GPA"],
        rows: gpaRows
          .filter((student) => student.academicStatus === "Dean's List")
          .map((student) => ({
            "Student ID": student.studentId,
            "Student Name": student.studentName,
            GPA: student.gpa.toFixed(4),
          })),
      };
    } else {
      report = {
        type,
        title: "System Usage Report",
        columns: ["Category", "Total"],
        rows: [
          { Category: "Total Users", Total: stats.totalUsers.count },
          { Category: "Active Courses", Total: stats.activeCourses.count },
          { Category: "Total Students", Total: stats.totalStudents.count },
          { Category: "Coordinators", Total: stats.coordinators.count },
        ],
      };
    }

    setReportModal(report);
    setFeedback({
      type: "success",
      message: "Report generated successfully.",
    });
  };

  // Download report as CSV
  const handleDownloadCsv = () => {
    if (!reportModal) return;

    const headers = reportModal.columns;

    const csvRows = [
      headers.join(","),
      ...reportModal.rows.map((row) =>
        headers
          .map((header) => `"${String(row[header] ?? "").replace(/"/g, '""')}"`)
          .join(",")
      ),
    ];

    const csvContent = csvRows.join("\n");

    // Create a downloadable CSV file in the browser
    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${reportModal.type}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  // Frontend-only GPA recalculation demonstration
  const handleRecalculate = (studentId) => {
    setRecalcTarget(studentId);
    setFeedback(null);

    // Find the selected student
    const student = gpaRows.find(
      (row) => row.studentId === studentId
    );

    if (!student) return;

    // Demonstrate recalculation using the existing sample GPA
    const updatedGpa = Number(student.gpa.toFixed(4));

    setGpaRows((previousRows) =>
      previousRows.map((row) =>
        row.studentId === studentId
          ? {
              ...row,
              gpa: updatedGpa,
              academicStatus:
                updatedGpa >= 3.8 ? "Dean's List" : "Good Standing",
            }
          : row
      )
    );

    setFeedback({
      type: "success",
      message: `GPA recalculated for ${studentId}: ${updatedGpa.toFixed(4)}`,
    });

    setRecalcTarget("");
  };

  // Mark notification as read or unread
  const handleMarkRead = (notificationId) => {
    setNotifications((previousNotifications) =>
      previousNotifications.map((notification) =>
        notification._id === notificationId
          ? { ...notification, isRead: !notification.isRead }
          : notification
      )
    );
  };

  // Delete notification
  const handleDeleteNotification = (notificationId) => {
    setNotifications((previousNotifications) =>
      previousNotifications.filter(
        (notification) => notification._id !== notificationId
      )
    );

    setFeedback({
      type: "success",
      message: "Notification deleted successfully.",
    });
  };

  return (
    <div className="overview-container">

      {/* Page title */}
      <h1 className="page-title">System Overview</h1>

      <p className="page-subtitle">
        Monitor overall system performance and statistics
      </p>

      {/* Feedback message */}
      {feedback && (
        <div className={`admin-feedback ${feedback.type}`}>
          {feedback.message}
        </div>
      )}

      {/* Dashboard statistics */}
      <div className="stats-grid">

        <div className="stat-card">
          <h4>Total Users</h4>
          <h2>{stats.totalUsers.count.toLocaleString()}</h2>
          <span>{stats.totalUsers.changeLabel}</span>
        </div>

        <div className="stat-card">
          <h4>Active Courses</h4>
          <h2>{stats.activeCourses.count}</h2>
          <span>{stats.activeCourses.changeLabel}</span>
        </div>

        <div className="stat-card">
          <h4>Total Students</h4>
          <h2>{stats.totalStudents.count.toLocaleString()}</h2>
          <span>{stats.totalStudents.changeLabel}</span>
        </div>

        <div className="stat-card">
          <h4>Coordinators</h4>
          <h2>{stats.coordinators.count}</h2>
          <span>{stats.coordinators.changeLabel}</span>
        </div>

      </div>

      {/* Dashboard tabs */}
      <div className="tabs">

        <button
          className={activeTab === "manage" ? "active" : ""}
          onClick={() => setActiveTab("manage")}
        >
          GPA Management
        </button>

        <button
          className={activeTab === "analytics" ? "active" : ""}
          onClick={() => setActiveTab("analytics")}
        >
          Analytics
        </button>

        <button
          className={activeTab === "reports" ? "active" : ""}
          onClick={() => setActiveTab("reports")}
        >
          Reports
        </button>

        <button
          className={activeTab === "notifications" ? "active" : ""}
          onClick={() => setActiveTab("notifications")}
        >
          Notifications ({notifications.filter((n) => !n.isRead).length})
        </button>

      </div>

      {/* GPA Management */}
      {activeTab === "manage" && (
        <div className="table-card">

          <h3>GPA Management & Computation</h3>

          <table>
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Student Name</th>
                <th>GPA</th>
                <th>Academic Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {gpaRows.map((row) => (
                <tr key={row._id}>
                  <td>{row.studentId}</td>
                  <td>{row.studentName}</td>
                  <td>{row.gpa.toFixed(4)}</td>
                  <td>{row.academicStatus}</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => handleRecalculate(row.studentId)}
                      disabled={recalcTarget === row.studentId}
                    >
                      {recalcTarget === row.studentId
                        ? "Recalculating..."
                        : "Recalculate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

        </div>
      )}

      {/* Analytics */}
      {activeTab === "analytics" && (
        <div className="analytics-container">

          <div className="analytics-card">
            <h3>Grade Distribution</h3>
            <p className="subtitle">Overall Grade Distribution</p>

            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={gradeDistribution}>
                <XAxis dataKey="grade" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="count"
                  fill="#9a8cff"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="analytics-card">
            <h3>Grade Percentage Distribution</h3>
            <p className="subtitle">Current GPA Distribution (%)</p>

            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={gpaDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label
                >
                  {gpaDistribution.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>

                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

        </div>
      )}

      {/* Reports */}
      {activeTab === "reports" && (
        <div className="reports-section">

          <div className="report-card">
            <h3>GPA Summary Report</h3>
            <p>
              Complete GPA summary for all students with academic standing.
            </p>

            <button
              type="button"
              className="report-btn"
              onClick={() => handleGenerateReport("gpa-summary")}
            >
              Generate GPA Report
            </button>
          </div>

          <div className="report-card">
            <h3>Dean's List Report</h3>
            <p>
              List of students eligible for Dean's List recognition.
            </p>

            <button
              type="button"
              className="report-btn"
              onClick={() => handleGenerateReport("deans-list")}
            >
              Generate Dean's List
            </button>
          </div>

          <div className="report-card">
            <h3>System Usage Report</h3>
            <p>
              User activity and system usage statistics.
            </p>

            <button
              type="button"
              className="report-btn"
              onClick={() => handleGenerateReport("system-usage")}
            >
              Generate Report
            </button>
          </div>

        </div>
      )}

      {/* Notifications */}
      {activeTab === "notifications" && (
        <div className="notifications-section">

          {notifications.length === 0 ? (
            <div className="table-card">
              No notifications available.
            </div>
          ) : (
            notifications.map((notification) => (
              <div
                key={notification._id}
                className={`notification-card ${
                  notification.isRead ? "is-read" : ""
                }`}
              >
                <div>
                  <h4>{notification.title}</h4>
                  <p>{notification.message}</p>

                  <span className="time">
                    {formatDateTime(notification.createdAt)}
                    {notification.isRead ? " • Read" : ""}
                  </span>
                </div>

                <div className="notification-actions">

                  <span className={`badge ${notification.severity}`}>
                    {notification.severity}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleMarkRead(notification._id)}
                    title={notification.isRead ? "Mark as unread" : "Mark as read"}
                  >
                    {notification.isRead ? "Unread" : "Mark Read"}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleDeleteNotification(notification._id)
                    }
                    title="Delete notification"
                  >
                    Delete
                  </button>

                </div>
              </div>
            ))
          )}

        </div>
      )}

      {/* Report preview modal */}
      {reportModal && (
        <div
          className="admin-modal-backdrop"
          onClick={() => setReportModal(null)}
        >
          <div
            className="admin-modal wide"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="admin-modal-header">
              <h3>{reportModal.title}</h3>

              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setReportModal(null)}
              >
                ×
              </button>
            </div>

            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    {reportModal.columns.map((column) => (
                      <th key={column}>{column}</th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {reportModal.rows.length === 0 ? (
                    <tr>
                      <td colSpan={reportModal.columns.length}>
                        No records found.
                      </td>
                    </tr>
                  ) : (
                    reportModal.rows.map((row, index) => (
                      <tr key={index}>
                        {reportModal.columns.map((column) => (
                          <td key={column}>{row[column]}</td>
                        ))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="admin-modal-actions">

              <button
                type="button"
                className="admin-btn-secondary"
                onClick={() => setReportModal(null)}
              >
                Close
              </button>

              <button
                type="button"
                className="admin-btn-primary"
                onClick={handleDownloadCsv}
              >
                Download CSV
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default SystemOverview;
