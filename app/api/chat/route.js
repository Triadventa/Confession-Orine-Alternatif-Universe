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

    // PAKAI STREAMING AGAR TIDAK NYANGKUT
    const response = await ai.models.generateContentStream({
      model: "gemini-3.8-flash",
      contents: prompt,
      config: {
        maxOutputTokens: 300,
        temperature: 0.7,
      }
    });

    // Buat ReadableStream untuk mengirim teks sedikit demi sedikit
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of response) {
            const text = chunk.text();
            if (text) {
              // Kirim potongan teks ke frontend
              controller.enqueue(new TextEncoder().encode(text));
            }
          }
          controller.close();
        } catch (error) {
          console.error("Error Stream:", error);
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
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
