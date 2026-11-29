"use client";
import { useState } from "react";
import "./globals.css";

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [lanaCount, setLanaCount] = useState(0); // Ngecek udah berapa kali Lana muncul

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return; // Hapus 'loading' di sini biar bisa spam chat

    const newMessages = [...messages, { role: "user", text: input }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ history: newMessages, lanaCount: lanaCount }), // Kirim lanaCount ke backend
      });
      
      const data = await res.json();
      let replyText = data.reply || data.error || "*(Pesan tidak terbaca)*";
      
      // Kalau backend bilang ini pesan Lana, tambah terus count-nya
      if (replyText.includes("lana")) {
        setLanaCount(prev => prev + 1);
      } else {
        setLanaCount(0); // Kalau Erine beneran bales, reset hitungan Lana
      }

      setMessages([...newMessages, { role: "erine", text: replyText }]);
      
    } catch (error) {
      setMessages([...newMessages, { role: "erine", text: "*(Koneksi ke Erine terputus. Coba kirim lagi ya...)*" }]);
    } finally {
      setLoading(false); // Bikin loading mati lagi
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
        />
        <button type="submit">Kirim</button>
      </form>
    </div>
  );
}
