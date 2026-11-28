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

    // Paksa pakai model yang disarankan Google sebelumnya
    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: prompt,
      config: {
        maxOutputTokens: 150, // Batasi panjang biar ga kelamaan mikir
        temperature: 0.7,
      }
    });

    // Ambil teks dengan aman
    const text = response.text || "hmm... (Erine bingung mau jawab apa)";

    return NextResponse.json({ reply: text });
    
  } catch (error) {
    console.error("Error Backend:", error.message);
    // Kembalikan pesan error yang lebih rapi ke frontend
    return NextResponse.json({ reply: `(Error: ${error.message || "Gagal terhubung ke AI"})` });
  }
}
