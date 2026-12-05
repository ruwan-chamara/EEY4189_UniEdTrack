import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./HelpIssues.css";
import "../../styles/admin/admin-modals.css";

const GUIDES = {
  userManagement: {
    title: "User Management Guide",
    summary: "Learn how to manage users, roles, and permissions.",
    steps: [
      "Open User Management from the left sidebar to view registered students, coordinators, and administrators.",
      "Use the search bar or role filters to locate a specific user account quickly.",
      "Add new accounts, update assigned roles, or toggle access permissions as required.",
    ],
  },
  gradeManagement: {
    title: "Grade Management",
    summary: "Complete guide to grade computation and reporting.",
    steps: [
      "Go to System Overview and select the GPA Management tab.",
      "Review student GPA credits and academic standing (Dean's List or Good Standing).",
      "Click Recalculate on a student row to recompute updated GPA credits and standing.",
    ],
  },
};

const HelpIssues = ({ searchQuery = "" }) => {
  const navigate = useNavigate();
  const [activeGuide, setActiveGuide] = useState(null);
  const [supportOpen, setSupportOpen] = useState(false);
  const [ticketForm, setTicketForm] = useState({
    subject: "",
    priority: "Medium",
    description: "",
  });
  const [feedback, setFeedback] = useState(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesQuery = (...texts) => {
    if (!normalizedQuery) return true;
    return texts.some((text) => text.toLowerCase().includes(normalizedQuery));
  };

  const showUserGuide = matchesQuery(
    "User Management Guide",
    "Learn how to manage users, roles, and permissions."
  );
  const showGradeGuide = matchesQuery(
    "Grade Management",
    "Complete guide to grade computation and reporting."
  );
  const showTechnicalSupport = matchesQuery(
    "Technical Support",
    "Get help with technical issues and system problems."
  );
  const showSystemSettings = matchesQuery(
    "System Settings",
    "Configure system-wide settings and preferences."
  );

  const handleSupportSubmit = (e) => {
    e.preventDefault();
    setFeedback({
      type: "success",
      message: `Support request submitted: "${ticketForm.subject}" (${ticketForm.priority} priority).`,
    });
    setTicketForm({ subject: "", priority: "Medium", description: "" });
    setSupportOpen(false);
  };

  return (
    <div className="help-page">
      <h1 className="help-page-title">Help &amp; Issues</h1>

      {feedback && (
        <div className={`admin-feedback ${feedback.type}`}>
          {feedback.message}
        </div>
      )}

      {/* ===== SYSTEM DOCUMENTATION ===== */}
      {(showUserGuide || showGradeGuide) && (
        <section className="help-section-card">
          <h2 className="help-section-heading">System Documentation</h2>

          <div className="help-items-list">
            {showUserGuide && (
              <div className="help-item-card">
                <h3 className="help-item-title">User Management Guide</h3>
                <p className="help-item-desc">
                  Learn how to manage users, roles, and permissions.
                </p>
                <button
                  type="button"
                  className="help-action-btn"
                  onClick={() => setActiveGuide(GUIDES.userManagement)}
                >
                  <svg
                    className="help-btn-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                    <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
                    <line x1="8" y1="12" x2="16" y2="12" />
                    <line x1="8" y1="16" x2="13" y2="16" />
                  </svg>
                  <span>View Guide</span>
                </button>
              </div>
            )}

            {showGradeGuide && (
              <div className="help-item-card">
                <h3 className="help-item-title">Grade Management</h3>
                <p className="help-item-desc">
                  Complete guide to grade computation and reporting.
                </p>
                <button
                  type="button"
                  className="help-action-btn"
                  onClick={() => setActiveGuide(GUIDES.gradeManagement)}
                >
                  <svg
                    className="help-btn-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                    <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
                    <line x1="8" y1="12" x2="16" y2="12" />
                    <line x1="8" y1="16" x2="13" y2="16" />
                  </svg>
                  <span>View Guide</span>
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ===== SYSTEM SUPPORT ===== */}
      {(showTechnicalSupport || showSystemSettings) && (
        <section className="help-section-card">
          <h2 className="help-section-heading">System Support</h2>

          <div className="help-items-list">
            {showTechnicalSupport && (
              <div className="help-item-card">
                <h3 className="help-item-title">Technical Support</h3>
                <p className="help-item-desc">
                  Get help with technical issues and system problems.
                </p>
                <button
                  type="button"
                  className="help-action-btn"
                  onClick={() => setSupportOpen(true)}
                >
                  <svg
                    className="help-btn-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                    <line x1="12" y1="17" x2="12.01" y2="17" />
                  </svg>
                  <span>Contact Support</span>
                </button>
              </div>
            )}

            {showSystemSettings && (
              <div className="help-item-card">
                <h3 className="help-item-title">System Settings</h3>
                <p className="help-item-desc">
                  Configure system-wide settings and preferences.
                </p>
                <button
                  type="button"
                  className="help-action-btn"
                  onClick={() => navigate("/admin/settings")}
                >
                  <svg
                    className="help-btn-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                  <span>System Settings</span>
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {!showUserGuide &&
        !showGradeGuide &&
        !showTechnicalSupport &&
        !showSystemSettings && (
          <div className="help-section-card">
            <p className="help-item-desc">
              No help resources found matching &ldquo;{searchQuery}&rdquo;.
            </p>
          </div>
        )}

      {/* ===== GUIDE MODAL ===== */}
      {activeGuide && (
        <div
          className="admin-modal-backdrop"
          onClick={() => setActiveGuide(null)}
        >
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{activeGuide.title}</h3>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setActiveGuide(null)}
              >
                ×
              </button>
            </div>
            <p className="help-modal-summary">{activeGuide.summary}</p>
            <ol className="help-guide-list">
              {activeGuide.steps.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ol>
            <div className="admin-modal-actions">
              <button
                type="button"
                className="admin-btn-primary"
                onClick={() => setActiveGuide(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== CONTACT SUPPORT MODAL ===== */}
      {supportOpen && (
        <div
          className="admin-modal-backdrop"
          onClick={() => setSupportOpen(false)}
        >
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>Contact Technical Support</h3>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setSupportOpen(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSupportSubmit} className="admin-form-grid">
              <div className="admin-form-group">
                <label>Issue Subject</label>
                <input
                  type="text"
                  value={ticketForm.subject}
                  onChange={(e) =>
                    setTicketForm({ ...ticketForm, subject: e.target.value })
                  }
                  placeholder="e.g. GPA computation mismatch"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label>Priority</label>
                <select
                  value={ticketForm.priority}
                  onChange={(e) =>
                    setTicketForm({ ...ticketForm, priority: e.target.value })
                  }
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div className="admin-form-group">
                <label>Description</label>
                <textarea
                  rows={4}
                  value={ticketForm.description}
                  onChange={(e) =>
                    setTicketForm({ ...ticketForm, description: e.target.value })
                  }
                  placeholder="Describe the issue and steps to reproduce..."
                  required
                />
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => setSupportOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary">
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HelpIssues;