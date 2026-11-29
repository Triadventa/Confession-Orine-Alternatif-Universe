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

    // DAFTAR MODEL DIPERBARUI (Hanya yang masih aktif di Google)
    // Kita pakai 3.8-flash dulu, kalau penuh pindah ke 1.5-flash
    const models = ["gemini-3.8-flash", "gemini-1.5-flash"]; 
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
        
        if (response.text) {
          text = response.text;
          break; // Kalau sukses, langsung berhenti nyari
        }
      } catch (error) {
        console.error(`Gagal di ${modelName}:`, error.message);
        lastError = error;
        
        // Jika error 503 (Penuh) ATAU 404 (Model tidak ada), coba model berikutnya
        if (error.message.includes("503") || error.message.includes("404") || error.message.includes("UNAVAILABLE")) {
          continue; 
        } else {
          throw error; // Kalau API Key salah, langsung berhenti
        }
      }
    }

    if (!text) {
      throw new Error("Semua server Google sedang penuh atau sibuk. Coba lagi nanti ya.");
    }

    return new Response(JSON.stringify({ reply: text }), { 
      headers: { 'Content-Type': 'application/json' } 
    });

  } catch (error) {
    console.error("Error Backend:", error.message);
    return new Response(JSON.stringify({ error: `(Sistem: ${error.message})` }), { status: 500 });
  }
}
