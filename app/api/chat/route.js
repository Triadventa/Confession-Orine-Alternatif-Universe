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

    let response;
    let maxRetries = 4; // Coba sampai 4 kali
    let delay = 2000; // Mulai tunggu 2 detik

    for (let i = 0; i < maxRetries; i++) {
      try {
        response = await ai.models.generateContentStream({
          model: "gemini-3.8-flash",
          contents: prompt,
          config: {
            maxOutputTokens: 300,
            temperature: 0.7,
          }
        });
        break; // Kalau sukses, keluar dari loop
      } catch (error) {
        // Kalau error 503 (Server Penuh) dan belum mentok, tunggu lalu coba lagi
        if (error.message.includes("503") && i < maxRetries - 1) {
          console.log(`Server Google penuh. Mencoba lagi dalam ${delay/1000} detik...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          delay *= 2; // Waktu tunggu jadi 2s, 4s, 8s
        } else {
          throw error; // Lempar error kalau udah mentok atau bukan 503
        }
      }
    }

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of response) {
            const text = chunk.text();
            if (text) {
              controller.enqueue(new TextEncoder().encode(text));
            }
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
    // Kalau udah nyoba 4x tetep gagal, baru kasih pesan manis ini
    return new Response(JSON.stringify({ error: "Server Google lagi penuh banget. Coba chat lagi 1 menit kemudian ya!" }), { status: 503 });
  }
}
