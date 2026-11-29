import { GoogleGenAI } from "@google/genai";

export async function POST(req) {
  try {
    const { history, lanaCount } = await req.json(); 
    
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ reply: "aloo, ini lana temennya erine..." }), { status: 200 });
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

    // HANYA PAKAI MODEL YANG MASIH HIDUP
    const models = ["gemini-3.8-flash"]; 
    let text = null;

    for (const modelName of models) {
      try {
        const response = await Promise.race([
          ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: { maxOutputTokens: 300, temperature: 0.7 }
          }),
          new Promise((_, reject) => setTimeout(() => reject(new Error("TIMEOUT")), 8000))
        ]);
        
        if (response && response.text) {
          text = response.text;
          break; 
        }
      } catch (error) {
        console.log(`Model ${modelName} gagal atau timeout.`);
        // Kalau error 404, kita skip aja, karena kita cuma punya 1 model
        // Kalau error 503, kita juga skip, nanti masuk ke logika Lana
      }
    }

    // --- LOGIKA LANA (JIKA SERVER GOOGLE DOWN ATAU TIMEOUT) ---
    if (!text) {
      let lanaReply = "";
      
      if (lanaCount === 0) {
        lanaReply = "aloo, ini lana temennya erine.. erine lgi nugas cuyy, ntar chat lagi yaa";
      } else if (lanaCount === 1) {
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
    return new Response(JSON.stringify({ reply: "aloo, ini lana temennya erine..." }), { status: 200 });
  }
}
