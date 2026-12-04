import { useEffect, useState } from "react";

// Backend URL for fetching discussion threads
const API_BASE = "http://localhost:5001/api/issues";

// Small non-clickable pill badge showing "Student" or "Lecturer"
function RoleBadge({ role }) {
  const isLecturer = role === "Lecturer";

  return (
    <span
      title="Non-clickable role badge"
      style={{
        display: "inline-block",
        padding: "2px 10px",
        borderRadius: "999px",
        fontSize: "12px",
        fontWeight: 600,
        marginLeft: "8px",
        backgroundColor: isLecturer ? "#dbeafe" : "#dcfce7",
        color: isLecturer ? "#1e40af" : "#166534",
        border: `1px solid ${isLecturer ? "#93c5fd" : "#86efac"}`,
        userSelect: "none",
      }}
    >
      {isLecturer ? "Lecturer" : "Student"}
    </span>
  );
}

export default function Issues() {
  // Stores discussion threads loaded from the server
  const [threads, setThreads] = useState([]);
  // Stores a simple message shown on screen
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  // State for the two required fields when starting a thread
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  // State for optional course, poster name, and Student/Lecturer role
  const [course, setCourse] = useState("");
  const [name, setName] = useState("");
  const [authorRole, setAuthorRole] = useState("Student");

  // Stores draft reply text per thread ID so each thread has its own input state
  const [replyDrafts, setReplyDrafts] = useState({});
  const [replyAuthors, setReplyAuthors] = useState({});
  const [replyRoles, setReplyRoles] = useState({});

  // Helper to show a feedback message consistently
  function showFeedback(text, error = false) {
    setMessage(text);
    setIsError(error);
  }

  // Fetches existing threads from the backend (newest first)
  async function loadThreads() {
    try {
      const res = await fetch(API_BASE);
      const data = await res.json();

      if (!res.ok) {
        showFeedback(data.message || "Could not load discussion threads.", true);
        return;
      }

      setThreads(data);
    } catch {
      showFeedback("Cannot reach the backend server.", true);
    }
  }

  // Loads threads once when the page opens
  useEffect(() => {
    loadThreads();
  }, []);

  // Validates required fields and sends a new thread to POST /api/issues
  async function handleCreateThread(e) {
    // Stop normal browser form reload
    e.preventDefault();

    // Title and description are required to start a thread
    if (!title.trim()) {
      showFeedback("Title is required.", true);
      return;
    }
    if (!description.trim()) {
      showFeedback("Description is required.", true);
      return;
    }

    try {
      // Send new thread data to the backend
      const res = await fetch(API_BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || "User",
          authorRole,
          course: course.trim(),
          title: title.trim(),
          description: description.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        showFeedback(data.message || "Could not post discussion thread.", true);
        return;
      }

      // Reset form boxes after saving
      setName("");
      setAuthorRole("Student");
      setCourse("");
      setTitle("");
      setDescription("");
      showFeedback("Discussion thread posted.", false);

      // Refresh the list so the new thread appears on screen
      await loadThreads();
    } catch {
      showFeedback("Error posting discussion thread.", true);
    }
  }

  // Updates draft reply text for a single thread without touching other threads
  function handleReplyChange(threadId, value) {
    setReplyDrafts((prev) => ({
      ...prev,
      [threadId]: value,
    }));
  }

  // Validates non-empty reply text and sends it to POST /api/issues/:id/comments
  async function handleAddReply(e, threadId) {
    // Stop normal browser form reload
    e.preventDefault();
    const replyText = (replyDrafts[threadId] || "").trim();

    if (!replyText) {
      showFeedback("Please write the reply before posting.", true);
      return;
    }

    try {
      // Send reply to backend; authorName, authorRole, and createdAt are recorded
      const res = await fetch(`${API_BASE}/${threadId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: (replyAuthors[threadId] || "").trim() || "User",
          authorRole: replyRoles[threadId] || "Student",
          text: replyText,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        showFeedback(data.message || "Could not post reply.", true);
        return;
      }

      // Clear only this thread's reply box after saving
      setReplyDrafts((prev) => ({ ...prev, [threadId]: "" }));
      setReplyAuthors((prev) => ({ ...prev, [threadId]: "" }));
      setReplyRoles((prev) => ({ ...prev, [threadId]: "Student" }));
      showFeedback("Reply posted.", false);

      // Refresh threads so the new reply and timestamp appear immediately
      await loadThreads();
    } catch {
      showFeedback("Error posting reply.", true);
    }
  }

  return (
    <div style={{ maxWidth: "850px", margin: "20px auto", padding: "12px" }}>
      <h1>Course Discussion Threads</h1>

      {/* Dismissible validation or success feedback banner */}
      {message && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "10px",
            marginBottom: "16px",
            borderRadius: "6px",
            backgroundColor: isError ? "#fee2e2" : "#dcfce7",
            color: isError ? "#991b1b" : "#166534",
            border: `1px solid ${isError ? "#fca5a5" : "#86efac"}`,
          }}
        >
          <span> {message} </span>
          <button
            type="button"
            onClick={() => showFeedback("", false)}
            style={{
              background: "transparent",
              border: "none",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            &times;
          </button>
        </div>
      )}

      {/* Form to start a new thread */}
      <form
        onSubmit={handleCreateThread}
        noValidate
        style={{
          border: "1px solid #ccc",
          borderRadius: "6px",
          padding: "12px",
          marginBottom: "16px",
        }}
      >
        <h2>Start a Thread</h2>

        {/* Poster name, author role selector, and course */}
        <div 
          style={{ 
            display: "flex", 
            gap: "8px", 
            marginBottom: "8px", 
            flexWrap: "wrap" 
          }}
        >
          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <select 
            value={authorRole} 
            onChange={(e) => setAuthorRole(e.target.value)}
          >
            <option value="Student">Student</option>
            <option value="Lecturer">Lecturer</option>
          </select>
          <input
            type="text"
            placeholder="Course (optional)"
            value={course}
            onChange={(e) => setCourse(e.target.value)}
          />
        </div>

        {/* Title input box */}
        <div style={{ marginBottom: "8px" }}>
          <input
            type="text"
            placeholder="Title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        {/* Description input box */}
        <div style={{ marginBottom: "8px" }}>
          <textarea
            placeholder="Description *"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* Submit button to post the thread */}
        <button type="submit">Post Thread</button>
      </form>
        
      {/* Existing threads list */}
      {threads.length === 0 ? (
        <p>No discussion threads available.</p>
      ) : (
        threads.map((thread) => (
          <div
            key={thread._id}
            style={{
              border: "1px solid #ccc",
              borderRadius: "6px",
              padding: "12px",
              marginBottom: "10px",
            }}
          >
            <h2>{thread.title}</h2>
            {/* Only show Course when a course was actually typed */}
            <p style={{ fontSize: "14px", color: "#4b5563", marginBottom: "8px" }}>
              {thread.course && (
                <>
                  <strong>Course:</strong> {thread.course} ·{" "} 
                </>
              )}
              <strong>By:</strong> {thread.name || "User"}
              <RoleBadge role={thread.authorRole} />
              {thread.createdAt && (
                <span> · {new Date(thread.createdAt).toLocaleString()}</span>
              )}
            </p>
            <p style={{ whiteSpace: "pre-wrap" }}>{thread.description}</p>

            {/* Existing replies underneath the main thread */}
            <div
              style={{
                marginTop: "10px",
                paddingTop: "8px",
                borderTop: "1px solid #e5e7eb",
              }}
            >
              <p>
                <strong>Replies ({thread.comments?.length || 0})</strong>
              </p>
              {(thread.comments || []).map((cmt, index) => (
                <div
                  key={cmt._id || index}
                  style={{
                    background: "#fafafa",
                    border: "1px solid #e5e7eb",
                    padding: "8px",
                    marginBottom: "6px",
                  }}
                >
                  <div>
                    <strong>{cmt.authorName || "User"}</strong>
                    <RoleBadge role={cmt.authorRole} />
                    {cmt.createdAt && (
                      <span> · {new Date(cmt.createdAt).toLocaleString()}</span>
                    )}
                  </div>
                  <p style={{ margin: "4px 0 0 0", whiteSpace: "pre-wrap" }}>
                    {cmt.text}
                  </p>
                </div>
              ))}

              {/* Reply form under the thread (requires non-empty reply text) */}
              <form
                onSubmit={(e) => handleAddReply(e, thread._id)}
                noValidate
                style={{ marginTop: "8px", display: "flex", gap: "8px", flexWrap: "wrap" }}
              >
                <input
                  type="text"
                  placeholder="Write a reply *"
                  value={replyDrafts[thread._id] || ""}
                  onChange={(e) => handleReplyChange(thread._id, e.target.value)}
                />
                <button type="submit">Post Reply</button>
              </form>
            </div>
          </div>
        ))
      )}
    </div>
  );
}