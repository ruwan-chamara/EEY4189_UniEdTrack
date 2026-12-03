import { useState } from "react";

export default function Issues() {
  const [threads, setThreads] = useState([]);
  const [message, setMessage] = useState("");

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

  useEffect(() => {
    loadThreads();
  }, []);

  return (
    <div style={{ maxWidth: "850px", margin: "20px auto", padding: "12px" }}>
      <h1>Course Discussion Threads</h1>
      {message && <p>{message}</p>}
      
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
              {thread.studentName}
            </p>
            <p>{thread.description}</p>
          </div>
        ))
      )}
    </div>
  );
}