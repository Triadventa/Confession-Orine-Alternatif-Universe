import { GoogleGenAI } from "@google/genai";

export async function POST(req) {
  try {
    const { history } = await req.json();
    
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ reply: "aloo, ini lana..." }), { status: 200 });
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

    const models = ["gemini-3.8-flash", "gemini-1.5-flash"]; 
    let text = null;

    for (const modelName of models) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: { maxOutputTokens: 300, temperature: 0.7 }
        });
        
        if (response.text) {
          text = response.text;
          break; // Sukses, keluar dari loop
        }
      } catch (error) {
        // Abaikan error 503/404, biarkan loop lanjut ke model berikutnya
        if (!error.message.includes("503") && !error.message.includes("404") && !error.message.includes("UNAVAILABLE")) {
          throw error; 
        }
      }
    }

    // --- LOGIKA LANA (JIKA SERVER GOOGLE DOWN) ---
    if (!text) {
      // Hitung berapa banyak chat user berturut-turut di akhir history
      let userSpamCount = 0;
      for (let i = history.length - 1; i >= 0; i--) {
        if (history[i].role === 'user') {
          userSpamCount++;
        } else {
          break; // Berhenti kalau ketemu chat Erine/Lana sebelumnya
        }
      }

      let lanaReply = "";

      if (userSpamCount === 1) {
        // Chat pertama pas server down
        lanaReply = "aloo, ini lana temennya erine.. erine lgi nugas cuyy, ntar chat lagi yaa";
      } else if (userSpamCount === 2) {
        // Chat kedua pas server masih down
        lanaReply = "ehh oline ya? erine beneran lagi fokus nugas nih, jgn diganggu duluu";
      } else {
        // Chat ketiga dan seterusnya (Lana marah)
        lanaReply = "olineee, sabar dongg! erine baru mau ngerjain tugasnya udah di-chat terus aja. nanti kalo udah kelar aku suruh bales deh 🙄";
      }

      return new Response(JSON.stringify({ reply: lanaReply }), { 
        headers: { 'Content-Type': 'application/json' } 
      });
    }

    return new Response(JSON.stringify({ reply: text }), { 
      headers: { 'Content-Type': 'application/json' } 
    });

  } catch (error) {
    // Jika error fatal (misal API key salah), tetap tampilkan Lana
    return new Response(JSON.stringify({ reply: "aloo, ini lana temennya erine.. erine lgi nugas cuyy, ntar chat lagi yaa" }), { status: 200 });
  }
}
