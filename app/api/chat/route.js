import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { history } = await req.json();
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const prompt = `Kamu adalah Erine, anak IPS. Balas chat Oline dengan singkat, gaya anak SMA (pakai wkwk).
    Riwayat: ${history.map(m => `${m.role}: ${m.text}`).join('\n')}
    Balasan Erine:`;

    // Paksa pakai 1.5-flash
    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash", 
      contents: prompt,
    });

    return NextResponse.json({ reply: response.text });
  } catch (error) {
    // Kalau error, tampilkan di layar!
    return NextResponse.json({ reply: `(DEBUG ERROR: ${error.message})` });
  }
}
