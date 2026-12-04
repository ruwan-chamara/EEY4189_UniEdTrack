import { useEffect, useState } from "react";

// Backend URL for fetching discussion threads
const API_BASE = "http://localhost:5001/api/issues";

export default function Issues() {
  // Stores discussion threads loaded from the server
  const [threads, setThreads] = useState([]);
  // Stores a simple message shown on screen
  const [message, setMessage] = useState("");

  // State for the two required fields when starting a thread
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  // Fetches existing threads from the backend (newest first)
  async function loadThreads() {
    try {
      const res = await fetch(API_BASE);
      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Could not load discussion threads.");
        return;
      }

      setThreads(data);
    } catch {
      setMessage("Cannot reach the backend server.");
    }
  }

  // Loads threads once when the page opens
  useEffect(() => {
    loadThreads();
  }, []);

  return (
    <div style={{ maxWidth: "850px", margin: "20px auto", padding: "12px" }}>
      <h1>Course Discussion Threads</h1>
      {message && <p>{message}</p>}

      {/* box holding Title and Description inputs*/}
      <div
        style={{
          border: "1px solid #ccc",
          padding: "12px",
          marginBottom: "16px",
        }}
      >
        <h2>Start a Thread</h2>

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
        <div>
          <textarea
            placeholder="Description *"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </div>

      {/* Existing threads list */}
      {threads.length === 0 ? (
        <p>No discussion threads available.</p>
      ) : (
        threads.map((thread) => (
          <div
            key={thread._id}
            style={{
              border: "1px solid #ccc",
              padding: "12px",
              marginBottom: "10px",
            }}
          >
            <h2>{thread.title}</h2>
            <p>
              <strong>Course:</strong> {thread.course} · <strong>By:</strong>{" "}
              {thread.name}
            </p>
            <p>{thread.description}</p>
          </div>
        ))
      )}
    </div>
  );
}