import { useState } from "react";

export default function Issues() {
  const [threads, setThreads] = useState([]);
  const [message, setMessage] = useState("");

  return (
    <div>
      <h1>Course Discussion Threads</h1>
      {message && <p>{message}</p>}
      <p>Discussion board loading area ({threads.length} threads).</p>
    </div>
  );
}