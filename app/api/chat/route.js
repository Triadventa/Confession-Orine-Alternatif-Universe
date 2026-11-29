import { GoogleGenAI } from "@google/genai";

export async function POST(req) {
  try {
    const { history } = await req.json();
    
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ reply: "aloo, ini lana temennya erine.." }), { status: 200 });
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
        // KITA PASANG BATAS WAKTU 8 DETIK PER MODEL
        const response = await Promise.race([
          ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: { maxOutputTokens: 300, temperature: 0.7 }
          }),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error("TIMEOUT")), 8000) // 8000ms = 8 detik
          )
        ]);
        
        if (response && response.text) {
          text = response.text;
          break; 
        }
      } catch (error) {
        console.log(`Model ${modelName} gagal atau timeout.`);
        // Lanjut ke model berikutnya
      }
    }

    // --- LOGIKA LANA (JIKA SERVER GOOGLE DOWN ATAU TIMEOUT) ---
    if (!text) {
      let userSpamCount = 0;
      for (let i = history.length - 1; i >= 0; i--) {
        if (history[i].role === 'user') {
          userSpamCount++;
        } else {
          break;
        }
      }

      let lanaReply = "";
      if (userSpamCount === 1) {
        lanaReply = "aloo, ini lana temennya erine.. erine lgi nugas cuyy, ntar chat lagi yaa";
      } else if (userSpamCount === 2) {
        lanaReply = "ehh oline ya? erine beneran lagi fokus nugas nih, jgn diganggu duluu";
      } else {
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
    return new Response(JSON.stringify({ reply: "aloo, ini lana temennya erine.. erine lgi nugas cuyy, ntar chat lagi yaa" }), { status: 200 });
  }
}
