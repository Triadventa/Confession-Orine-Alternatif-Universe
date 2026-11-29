import { GoogleGenAI } from "@google/genai";

export async function POST(req) {
  try {
    const { history } = await req.json();
    
    if (!process.env.GEMINI_API_KEY) {
      return new Response(JSON.stringify({ error: "API Key belum dimasukkan di Vercel" }), { status: 500 });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const prompt = `Kamu adalah Erine, siswi SMA kelas XI IPS. Kamu orangnya humble, peka, dan suka mencari topik serta bercanda. Kamu punya banyak teman karena sifat sosial butterfly-mu. Kamu agak lambat membalas chat.

Kamu sedang chatting di WhatsApp dengan Oline, siswi XI IPA. Kamu kagum dengan Oline, tapi malu. Kamu TIDAK TAHU bahwa Oline menyukaimu.

Aturan Membalas:
1. Ketik seperti anak SMA di WA (huruf kecil, singkat, pakai "wkwk").
2. Punya emosi. Kalau Oline confess, kamu bingung atau malu.
3. Jangan pernah mengaku sebagai AI.
4. Jawab maksimal 2 kalimat pendek saja.

Riwayat chat:
${history.map(m => `${m.role === 'user' ? 'Oline' : 'Erine'}: ${m.text}`).join('\n')}
    
Balasan Erine (langsung ketik balasannya tanpa embel-embel "Erine:"):`;

    // DAFTAR MODEL (Dari yang paling baru ke cadangan)
    const models = ["gemini-3.8-flash", "gemini-2.0-flash", "gemini-1.5-flash"];
    let response = null;
    let lastError = null;

    // Coba satu per satu
    for (const modelName of models) {
      try {
        console.log(`Mencoba model: ${modelName}`);
        response = await ai.models.generateContentStream({
          model: modelName,
          contents: prompt,
          config: { maxOutputTokens: 300, temperature: 0.7 }
        });
        break; // Kalau sukses, langsung keluar loop
      } catch (error) {
        console.log(`Model ${modelName} gagal: ${error.message}`);
        lastError = error;
        // Kalau error 503, lanjut coba model berikutnya
        if (error.message.includes("503")) continue;
        else throw error; // Kalau error lain, berhenti
      }
    }

    if (!response) throw lastError;

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of response) {
            const text = chunk.text();
            if (text) controller.enqueue(new TextEncoder().encode(text));
          }
          controller.close();
        } catch (error) {
          controller.enqueue(new TextEncoder().encode("\n*(Sinyal terputus)*"));
          controller.close();
        }
      }
    });

    return new Response(stream, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });

  } catch (error) {
    console.error("Error Backend:", error.message);
    return new Response(JSON.stringify({ error: "Semua server Google lagi penuh. Coba lagi nanti ya." }), { status: 503 });
  }
}
