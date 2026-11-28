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
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      // Kita pasang batas waktu 15 detik
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ history: newMessages }),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (!res.ok) throw new Error("Server Error");
      
      const data = await res.json();
      setMessages([...newMessages, { role: "erine", text: data.reply }]);
      
    } catch (error) {
      // Kalau error atau kelamaan, munculkan pesan ini
      setMessages([...newMessages, { role: "erine", text: "*(Erine kelamaan mikir / koneksi terputus. Coba chat lagi ya...)*" }]);
    } finally {
      setLoading(false); // Selalu matikan loading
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
        {loading && <div className="message erine">*(Erine sedang mengetik...)*</div>}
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
