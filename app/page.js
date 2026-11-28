"use client";
import { useState } from "react";
import "./globals.css";

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const newMessages = [...messages, { role: "user", text: input }];
    setMessages([...newMessages, { role: "erine", text: "" }]); // Siapkan bubble kosong untuk Erine
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ history: newMessages }),
      });
      
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Server Error");
      }
      
      // Baca data streaming
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let erineText = "";

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          erineText += chunk;
          // Update bubble chat Erine secara real-time
          setMessages((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = { role: "erine", text: erineText };
            return updated;
          });
        }
      }
      
    } catch (error) {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = { role: "erine", text: `*(Error: ${error.message})*` };
        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-container">
      <div className="header">Erine (Online)</div>
      <div className="chat-box">
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            {msg.text}
          </div>
        ))}
        {loading && !messages[messages.length - 1]?.text && (
          <div className="message erine">*(Erine sedang mengetik...)*</div>
        )}
      </div>
      <form onSubmit={sendMessage} className="input-area">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ketik pesan..."
          disabled={loading}
        />
        <button type="submit" disabled={loading}>Kirim</button>
      </form>
    </div>
  );
}
