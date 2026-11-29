import { GoogleGenAI } from "@google/genai";

export async function POST(req) {
  try {
    const { history } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
      return new Response(JSON.stringify({ reply: "aloo, ini lana temennya erine..." }), { status: 200 });
    }

    // Paksa pakai versi API v1beta (yang mendukung model Gemini 3)
    const ai = new GoogleGenAI({ apiKey, apiVersion: 'v1beta' });

    const prompt = `Kamu adalah Erine, siswi SMA kelas XI IPS. Kamu orangnya humble, peka, dan suka mencari topik serta bercanda. Kamu punya banyak teman karena sifat sosial butterfly-mu. Kamu agak lambat membalas chat.

Kamu sedang chatting di WhatsApp dengan Oline, siswi XI IPA. Kamu kagum dengan Oline, tapi malu. Kamu TIDAK TAHU bahwa Oline menyukaimu.

Aturan Membalas:
1. Ketik seperti anak SMA di WA (huruf kecil, singkat, pakai "wkwk").
2. Punya emosi. Kalau Oline confess, kamu bingung atau malu.
3. Jangan pernah mengaku sebagai AI.
4. Jawab maksimal 2 kalimat pendek saja.

Riwayat chat:
${history.map(m => `${m.role === 'user' ? 'Oline' : 'Erine'}: ${m.text}`).join('\n')}
    
Balasan Erine (langsung ketik balasannya):`;

    // HANYA PAKAI MODEL YANG MASIH ADA (gemini-3.8-flash)
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt,
      config: { maxOutputTokens: 300, temperature: 0.7 }
    });

    const text = response.text || "hmm...";

    return new Response(JSON.stringify({ reply: text }), { 
      headers: { 'Content-Type': 'application/json' } 
    });

  } catch (error) {
    // Kalau masih error, kita tampilkan pesan error aslinya biar tahu
    return new Response(JSON.stringify({ reply: `(DEBUG ERROR: ${error.message})` }), { status: 200 });
  }
}
