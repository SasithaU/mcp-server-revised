"use client";
import { useState } from "react";

export default function Page() {
  const [q, setQ] = useState("");
  const [ans, setAns] = useState<string | null>(null);
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);

  async function ask() {
    const res = await fetch("/api/relay", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: "chat", payload: { question: q } }),
    });
    const json = await res.json();
    setAns(json.answer ?? JSON.stringify(json));
  }

  async function sendEmail() {
    if (!to || !subject || !body) {
      alert("Please fill all fields before sending.");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/relay", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: "send-email",
        payload: { to, subject, body },
      }),
    });
    const json = await res.json();
    setLoading(false);
    if (json.ok) {
      alert("✅ Email sent!");
      setTo("");
      setSubject("");
      setBody("");
    } else {
      alert(`❌ Send failed: ${JSON.stringify(json)}`);
    }
  }

  return (
    <main
      style={{
        maxWidth: 720,
        margin: "2rem auto",
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      <h1>MCP Playground</h1>

      <section>
        <h2>Ask about CV</h2>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ width: "100%", padding: 8 }}
          placeholder="e.g., What was my last position?"
        />
        <button onClick={ask} style={{ marginTop: 8 }}>
          Ask
        </button>
        {ans && (
          <p>
            <b>Answer:</b> {ans}
          </p>
        )}
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>Send Email</h2>
        <input
          value={to}
          onChange={(e) => setTo(e.target.value)}
          placeholder="Recipient"
          style={{ width: "100%", padding: 8 }}
        />
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject"
          style={{ width: "100%", padding: 8, marginTop: 8 }}
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Message body"
          rows={6}
          style={{ width: "100%", padding: 8, marginTop: 8 }}
        />
        <button onClick={sendEmail} style={{ marginTop: 8 }} disabled={loading}>
          {loading ? "Sending..." : "Send Email"}
        </button>
      </section>
    </main>
  );
}
