import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { history } = await req.json();
    
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ reply: "(Error: API Key belum dimasukkan di Vercel)" });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const prompt = `Kamu adalah Erine, siswi SMA kelas XI IPS. Kamu orangnya humble, peka, dan suka mencari topik serta bercanda. Kamu punya banyak teman karena sifat sosial butterfly-mu. Kamu agak lambat membalas chat.

Kamu sedang chatting di WhatsApp dengan Oline, siswi XI IPA. Kamu kagum dengan Oline, tapi malu. Kamu TIDAK TAHU bahwa Oline menyukaimu.

Aturan Membalas:
1. Ketik seperti anak SMA di WA (huruf kecil, singkat, pakai "wkwk").
2. Punya emosi. Kalau Oline confess, kamu bingung atau malu.
3. Jangan pernah mengaku sebagai AI.

Riwayat chat:
${history.map(m => `${m.role === 'user' ? 'Oline' : 'Erine'}: ${m.text}`).join('\n')}
    
Balasan Erine (langsung ketik balasannya):`;

    // --- FITUR AUTO-RETRY UNTUK ERROR 503 ---
    let response;
    let maxRetries = 3;
    let delay = 2000; // Mulai dari 2 detik

    for (let i = 0; i < maxRetries; i++) {
      try {
        response = await ai.models.generateContent({
          model: "gemini-3.8-flash",
          contents: prompt,
          config: {
            maxOutputTokens: 150,
            temperature: 0.7,
          }
        });
        break; // Kalau sukses, keluar dari loop
      } catch (error) {
        // Kalau error 503 (Server penuh) dan bukan percobaan terakhir, tunggu lalu coba lagi
        if (error.message.includes("503") && i < maxRetries - 1) {
          console.log(`Server Google penuh, mencoba lagi dalam ${delay/1000} detik...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          delay *= 2; // Waktu tunggu dilipatgandakan (2s, 4s, 8s)
        } else {
          throw error; // Lempar error kalau bukan 503 atau sudah mentok
        }
      }
    }

    const text = response.text || "hmm... (Erine bingung mau jawab apa)";

    return NextResponse.json({ reply: text });
    
  } catch (error) {
    console.error("Error Backend:", error.message);
    return NextResponse.json({ reply: `(Maaf ya, ini Lana.. Erine lagi ngerjain tugas. ntar aja chat lagi)` });
  }
}
