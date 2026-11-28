import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { history } = await req.json();
    
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ reply: "(Sistem: API Key belum dimasukkan di Vercel)" });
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

    // Langsung panggil, tanpa retry bertele-tele
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash", // Tetap pakai 3.8-flash
      contents: prompt,
      config: {
        maxOutputTokens: 500,
        temperature: 0.8,
      }
    });

    const text = response.text || "hmm... (Erine bingung mau jawab apa)";

    return NextResponse.json({ reply: text });
    
  } catch (error) {
    // KITA UBAH: Biar error aslinya kelihatan di chat!
    console.error("Error Backend:", error.message);
    return NextResponse.json({ 
      reply: `*(Sistem Error: ${error.message || "Gagal terhubung ke Google"} )*` 
    });
  }
}
