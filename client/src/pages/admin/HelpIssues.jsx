import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../../services/api";
import "./HelpIssues.css";
import "../../styles/admin/admin-modals.css";

const EMPTY_TICKET = {
  subject: "",
  category: "Technical",
  priority: "Medium",
  description: "",
};

const HelpIssues = () => {
  const navigate = useNavigate();
  const [guides, setGuides] = useState([]);
  const [selectedGuide, setSelectedGuide] = useState(null);
  const [supportOpen, setSupportOpen] = useState(false);
  const [tickets, setTickets] = useState([]);
  const [ticketForm, setTicketForm] = useState(EMPTY_TICKET);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    apiRequest("/admin/help/guides")
      .then((data) => setGuides(data.guides || []))
      .catch((err) => setFeedback({ type: "error", message: err.message }));
  }, []);

  const openGuide = async (slug) => {
    setFeedback(null);
    try {
      const data = await apiRequest(`/admin/help/guides/${encodeURIComponent(slug)}`);
      setSelectedGuide(data.guide);
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    }
  };

  const openSupportModal = async () => {
    setSupportOpen(true);
    setFeedback(null);
    try {
      const data = await apiRequest("/admin/support-tickets");
      setTickets(data.tickets || []);
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    }
  };

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await apiRequest("/admin/support-tickets", {
        method: "POST",
        body: JSON.stringify(ticketForm),
      });
      setTickets((prev) => [res.ticket, ...prev]);
      setTicketForm(EMPTY_TICKET);
      setFeedback({
        type: "success",
        message: "Support ticket submitted successfully.",
      });
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResolveTicket = async (ticket) => {
    const nextStatus = ticket.status === "Resolved" ? "Open" : "Resolved";
    try {
      const res = await apiRequest(`/admin/support-tickets/${ticket._id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      setTickets((prev) =>
        prev.map((t) => (t._id === ticket._id ? res.ticket : t))
      );
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    }
  };

  return (
    <div className="help-page">
      <h1 className="page-title">Help & Issues</h1>

      {feedback && (
        <div className={`admin-feedback ${feedback.type}`}>
          {feedback.message}
        </div>
      )}

      {/* ===== SYSTEM DOCUMENTATION ===== */}
      <div className="helpissues-card">
        <div className="help-content">
          <h3 className="section-title">System Documentation</h3>

          {guides.length > 0 ? (
            guides.map((guide) => (
              <div key={guide.slug} className="inner-card">
                <h4>{guide.title}</h4>
                <p>{guide.summary}</p>
                <button
                  type="button"
                  className="inner-primary-btn"
                  onClick={() => openGuide(guide.slug)}
                >
                  View Guide
                </button>
              </div>
            ))
          ) : (
            <>
              <div className="inner-card">
                <h4>User Management Guide</h4>
                <p>Learn how to manage users, roles, and permissions.</p>
                <button
                  type="button"
                  className="inner-primary-btn"
                  onClick={() => openGuide("user-management-guide")}
                >
                  View Guide
                </button>
              </div>

              <div className="inner-card">
                <h4>Grade Management</h4>
                <p>Complete guide to grade computation and reporting.</p>
                <button
                  type="button"
                  className="inner-primary-btn"
                  onClick={() => openGuide("grade-management")}
                >
                  View Guide
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ===== SYSTEM SUPPORT ===== */}
      <div className="helpissues-card">
        <div className="help-content">
          <h3 className="section-title">System Support</h3>

          <div className="inner-card">
            <h4>Technical Support</h4>
            <p>Get help with technical issues and system problems.</p>
            <button
              type="button"
              className="inner-primary-btn"
              onClick={openSupportModal}
            >
              Contact Support
            </button>
          </div>

          <div className="inner-card">
            <h4>System Settings</h4>
            <p>Configure system-wide settings and preferences.</p>
            <button
              type="button"
              className="inner-primary-btn"
              onClick={() => navigate("/admin/adminsettings")}
            >
              System Settings
            </button>
          </div>
        </div>
      </div>

      {/* GUIDE MODAL */}
      {selectedGuide && (
        <div
          className="admin-modal-backdrop"
          onClick={() => setSelectedGuide(null)}
        >
          <div
            className="admin-modal wide"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <h3>{selectedGuide.title}</h3>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setSelectedGuide(null)}
              >
                ×
              </button>
            </div>
            <p>{selectedGuide.summary}</p>
            {(selectedGuide.sections || []).map((sec, i) => (
              <div key={i} className="ticket-item" style={{ marginBottom: 12 }}>
                <h4 style={{ margin: "0 0 6px" }}>{sec.heading}</h4>
                <p style={{ margin: 0, color: "#374151" }}>{sec.body}</p>
              </div>
            ))}
            <div className="admin-modal-actions">
              <button
                type="button"
                className="admin-btn-primary"
                onClick={() => setSelectedGuide(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUPPORT TICKETS MODAL */}
      {supportOpen && (
        <div
          className="admin-modal-backdrop"
          onClick={() => setSupportOpen(false)}
        >
          <div
            className="admin-modal wide"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <h3>Technical Support</h3>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setSupportOpen(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmitTicket} className="admin-form-grid">
              <div className="admin-form-group">
                <label>Subject</label>
                <input
                  type="text"
                  value={ticketForm.subject}
                  onChange={(e) =>
                    setTicketForm({ ...ticketForm, subject: e.target.value })
                  }
                  placeholder="Brief summary of the issue"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label>Category</label>
                <select
                  value={ticketForm.category}
                  onChange={(e) =>
                    setTicketForm({ ...ticketForm, category: e.target.value })
                  }
                >
                  <option value="Technical">Technical</option>
                  <option value="User Access">User Access</option>
                  <option value="GPA & Grades">GPA & Grades</option>
                  <option value="Course Setup">Course Setup</option>
                  <option value="Other">Other</option>
                </select>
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
                  rows={3}
                  value={ticketForm.description}
                  onChange={(e) =>
                    setTicketForm({
                      ...ticketForm,
                      description: e.target.value,
                    })
                  }
                  placeholder="Describe the issue in detail..."
                  required
                />
              </div>

              <div className="admin-modal-actions">
                <button
                  type="submit"
                  className="admin-btn-primary"
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Submit Support Ticket"}
                </button>
              </div>
            </form>

            <div className="ticket-list">
              <h4>Recent Support Tickets</h4>
              {tickets.length === 0 ? (
                <p>No support tickets submitted yet.</p>
              ) : (
                tickets.map((t) => (
                  <div key={t._id} className="ticket-item">
                    <div className="ticket-item-top">
                      <strong>
                        {t.subject} ({t.priority})
                      </strong>
                      <span className="ticket-status-pill">{t.status}</span>
                    </div>
                    <p style={{ margin: "4px 0 8px", fontSize: 13 }}>
                      {t.description}
                    </p>
                    <button
                      type="button"
                      className="admin-btn-secondary"
                      onClick={() => handleResolveTicket(t)}
                    >
                      {t.status === "Resolved"
                        ? "Reopen Ticket"
                        : "Mark Resolved"}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HelpIssues;
