import { GoogleGenAI } from "@google/genai";

export async function POST(req) {
  try {
    const { history } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;
    const ai = new GoogleGenAI({ apiKey });

    const prompt = `Kamu adalah Erine, anak IPS. Balas chat Oline dengan singkat, gaya anak SMA (pakai wkwk). Riwayat: ${history.map(m => `${m.role}: ${m.text}`).join('\n')} Balasan Erine:`;

    // Kita coba langsung panggil model 1.5-flash (paling dasar)
    // Tanpa timer, tanpa Lana. Biar error aslinya kelihatan.
    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: prompt,
    });

    return new Response(JSON.stringify({ reply: response.text }), { headers: { 'Content-Type': 'application/json' } });

  } catch (error) {
    // KITA TAMPILKAN ERROR ASLINYA DI LAYAR
    return new Response(JSON.stringify({ reply: `(DEBUG ERROR: ${error.message})` }), { status: 200 });
  }
}
