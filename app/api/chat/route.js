import { GoogleGenAI } from "@google/genai";

export async function POST(req) {
  try {
    const { history } = await req.json();
    
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "API Key belum dimasukkan" }), { status: 500 });
    }

    const ai = new GoogleGenAI({ apiKey });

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

    // DAFTAR MODEL DARURAT (Jika 3.8 penuh, coba yang lain)
    const models = ["gemini-3.8-flash", "gemini-2.0-flash", "gemini-1.5-flash"];
    let text = null;
    let lastError = null;

    for (const modelName of models) {
      try {
        console.log(`Mencoba model: ${modelName}`);
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: { maxOutputTokens: 300, temperature: 0.7 }
        });
        
        // Jika berhasil, simpan teks dan hentikan pencarian
        if (response.text) {
          text = response.text;
          break; 
        }
      } catch (error) {
        console.error(`Gagal di ${modelName}:`, error.message);
        lastError = error;
        // Jika error 503 (penuh), lanjut ke model berikutnya
        if (error.message.includes("503") || error.message.includes("UNAVAILABLE")) {
          continue; 
        } else {
          throw error; // Jika error lain (misal Key salah), berhenti
        }
      }
    }

    // Jika semua model gagal
    if (!text) {
      throw new Error("Semua server Google sedang penuh. Coba lagi nanti ya.");
    }

    return new Response(JSON.stringify({ reply: text }), { 
      headers: { 'Content-Type': 'application/json' } 
    });

  } catch (error) {
    console.error("Error Backend:", error.message);
    return new Response(JSON.stringify({ error: `(Sistem: ${error.message})` }), { status: 500 });
  }
}
