import { useEffect, useState } from "react";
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
} from "recharts";
import { apiRequest, downloadCsvReport } from "../../services/api";
import "./systemoverview.css";
import "../../styles/admin/admin-modals.css";

const COLORS = ["#6b7fd7", "#9aa7ff", "#c7ceff", "#8896ff"];

function formatDateTime(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return String(isoString);
  return d.toLocaleString();
}

const SystemOverview = () => {
  const [activeTab, setActiveTab] = useState("manage");
  const [stats, setStats] = useState(null);
  const [gpaRows, setGpaRows] = useState([]);
  const [gradeDistribution, setGradeDistribution] = useState([]);
  const [gpaDistribution, setGpaDistribution] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [recalcTarget, setRecalcTarget] = useState("");
  const [reportModal, setReportModal] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);

  const loadOverviewData = async () => {
    setLoading(true);
    try {
      const [statsRes, gpaRes, analyticsRes, notifRes] = await Promise.all([
        apiRequest("/admin/overview/stats"),
        apiRequest("/admin/gpa"),
        apiRequest("/admin/analytics"),
        apiRequest("/admin/notifications"),
      ]);
      setStats(statsRes.stats);
      setGpaRows(gpaRes.gpas || []);
      setGradeDistribution(analyticsRes.gradeDistribution || []);
      setGpaDistribution(analyticsRes.gpaDistribution || []);
      setNotifications(notifRes.notifications || []);
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverviewData();
  }, []);

  const handleRecalculate = async (studentId) => {
    setRecalcTarget(studentId);
    setFeedback(null);
    try {
      const res = await apiRequest(
        `/admin/gpa/${encodeURIComponent(studentId)}/recalculate`,
        { method: "POST" }
      );
      setGpaRows((prev) =>
        prev.map((row) =>
          row.studentId === studentId ? res.gpaRecord : row
        )
      );
      setFeedback({
        type: "success",
        message: `Recalculated GPA for ${studentId}: ${Number(
          res.gpaRecord.gpa
        ).toFixed(4)} (${res.gpaRecord.academicStatus})`,
      });
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    } finally {
      setRecalcTarget("");
    }
  };

  const handleGenerateReport = async (type) => {
    setReportLoading(true);
    setFeedback(null);
    try {
      const report = await apiRequest(`/admin/reports/${encodeURIComponent(type)}`);
      setReportModal(report);
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    } finally {
      setReportLoading(false);
    }
  };

  const handleDownloadCsv = async (type) => {
    try {
      await downloadCsvReport(type);
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    }
  };

  const handleMarkRead = async (notification) => {
    try {
      const res = await apiRequest(
        `/admin/notifications/${notification._id}/read`,
        {
          method: "PATCH",
          body: JSON.stringify({ isRead: !notification.isRead }),
        }
      );
      setNotifications((prev) =>
        prev.map((n) => (n._id === notification._id ? res.notification : n))
      );
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    }
  };

  const handleDeleteNotification = async (id) => {
    try {
      await apiRequest(`/admin/notifications/${id}`, { method: "DELETE" });
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    }
  };

  return (
    <div className="overview-container">
      {/* Page Title */}
      <h1 className="page-title">System Overview</h1>
      <p className="page-subtitle">
        Monitor overall system performance and statistics
      </p>

      {feedback && (
        <div className={`admin-feedback ${feedback.type}`}>
          {feedback.message}
        </div>
      )}

      {/* STAT CARDS */}
      <div className="stats-grid">
        <div className="stat-card">
          <h4>Total Users</h4>
          <h2>{stats ? stats.totalUsers.count : "..."}</h2>
          <span>{stats ? stats.totalUsers.changeLabel : "Loading"}</span>
        </div>

        <div className="stat-card">
          <h4>Active Courses</h4>
          <h2>{stats ? stats.activeCourses.count : "..."}</h2>
          <span>{stats ? stats.activeCourses.changeLabel : "Loading"}</span>
        </div>

        <div className="stat-card">
          <h4>Total Students</h4>
          <h2>{stats ? stats.totalStudents.count : "..."}</h2>
          <span>{stats ? stats.totalStudents.changeLabel : "Loading"}</span>
        </div>

        <div className="stat-card">
          <h4>Coordinators</h4>
          <h2>{stats ? stats.coordinators.count : "..."}</h2>
          <span>{stats ? stats.coordinators.changeLabel : "Loading"}</span>
        </div>
      </div>

      {/* TABS */}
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

      {/* GPA TABLE */}
      {activeTab === "manage" && (
        <div className="table-card">
          <h3>GPA Management & Computation</h3>

          {loading ? (
            <p>Loading GPA records...</p>
          ) : (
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
                {gpaRows.length === 0 ? (
                  <tr>
                    <td colSpan={5}>No student GPA records found.</td>
                  </tr>
                ) : (
                  gpaRows.map((row) => (
                    <tr key={row._id || row.studentId}>
                      <td>{row.studentId}</td>
                      <td>{row.studentName}</td>
                      <td>{Number(row.gpa).toFixed(4)}</td>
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
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ANALYTICS TAB */}
      {activeTab === "analytics" && (
        <div className="analytics-container">
          {/* Grade Distribution */}
          <div className="analytics-card">
            <h3>Grade Distribution</h3>
            <p className="subtitle">Overall Grade Distribution</p>
            <BarChart width={350} height={250} data={gradeDistribution}>
              <XAxis dataKey="grade" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#9a8cff" radius={[6, 6, 0, 0]} />
            </BarChart>
          </div>

          {/* GPA Percentage Distribution */}
          <div className="analytics-card">
            <h3>Grade Percentage Distribution</h3>
            <p className="subtitle">Current GPA Distribution (%)</p>
            <PieChart width={350} height={250}>
              <Pie
                data={gpaDistribution}
                cx="50%"
                cy="50%"
                outerRadius={90}
                dataKey="value"
                label
              >
                {gpaDistribution.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </div>
        </div>
      )}

      {/* REPORTS TAB */}
      {activeTab === "reports" && (
        <div className="reports-section">
          {/* GPA Summary Report */}
          <div className="report-card">
            <h3>GPA Summary Report</h3>
            <p>Complete GPA summary for all students with academic standing.</p>
            <button
              type="button"
              className="report-btn"
              disabled={reportLoading}
              onClick={() => handleGenerateReport("gpa-summary")}
            >
              Generate GPA Report
            </button>
          </div>

          {/* Dean's List Report */}
          <div className="report-card">
            <h3>Dean's List Report</h3>
            <p>List of students eligible for Dean's List recognition.</p>
            <button
              type="button"
              className="report-btn"
              disabled={reportLoading}
              onClick={() => handleGenerateReport("deans-list")}
            >
              Generate Dean’s List
            </button>
          </div>

          {/* System Usage Report */}
          <div className="report-card">
            <h3>System Usage Report</h3>
            <p>User activity and system usage statistics.</p>
            <button
              type="button"
              className="report-btn"
              disabled={reportLoading}
              onClick={() => handleGenerateReport("system-usage")}
            >
              Generate Report
            </button>
          </div>
        </div>
      )}

      {/* NOTIFICATIONS TAB */}
      {activeTab === "notifications" && (
        <div className="notifications-section">
          {notifications.length === 0 ? (
            <div className="table-card">No notifications available.</div>
          ) : (
            notifications.map((n) => (
              <div
                key={n._id}
                className={`notification-card ${n.isRead ? "is-read" : ""}`}
              >
                <div>
                  <h4>{n.title}</h4>
                  <p>{n.message}</p>
                  <span className="time">
                    <img
                      src="https://img.icons8.com/?size=18&id=82772&format=png&color=000000"
                      alt="time"
                      className="icon"
                    />{" "}
                    {formatDateTime(n.occurredAt || n.createdAt)}
                    {n.isRead ? " • Read" : ""}
                  </span>
                </div>

                <div className="notification-actions">
                  <span className={`badge ${n.severity}`}>{n.severity}</span>
                  <button
                    type="button"
                    title={n.isRead ? "Mark as unread" : "Mark as read"}
                    onClick={() => handleMarkRead(n)}
                  >
                    <img
                      src="https://img.icons8.com/?size=18&id=11751&format=png&color=1A1A1A"
                      alt="mark-read"
                      className="icon"
                    />
                  </button>
                  <button
                    type="button"
                    title="Delete notification"
                    onClick={() => handleDeleteNotification(n._id)}
                  >
                    <img
                      src="https://img.icons8.com/?size=22&id=G3ke6AwujrRv&format=png&color=1A1A1A"
                      alt="Delete"
                      className="table-icon"
                    />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* REPORT PREVIEW MODAL */}
      {reportModal && (
        <div className="admin-modal-backdrop" onClick={() => setReportModal(null)}>
          <div
            className="admin-modal wide"
            onClick={(e) => e.stopPropagation()}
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

            {reportModal.summary && (
              <div className="report-summary-chips">
                {Object.entries(reportModal.summary).map(([key, val]) => (
                  <span key={key} className="report-summary-chip">
                    {key}: {String(val)}
                  </span>
                ))}
              </div>
            )}

            <table>
              <thead>
                <tr>
                  {reportModal.columns.map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {reportModal.rows.length === 0 ? (
                  <tr>
                    <td colSpan={reportModal.columns.length}>No rows found.</td>
                  </tr>
                ) : (
                  reportModal.rows.map((row, idx) => (
                    <tr key={idx}>
                      {reportModal.columns.map((col) => (
                        <td key={col}>{row[col]}</td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>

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
                onClick={() => handleDownloadCsv(reportModal.type)}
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
