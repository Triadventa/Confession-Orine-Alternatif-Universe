import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { history } = await req.json();
    
    // Di sini API Key kamu dipanggil dari Vercel Settings
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    // System prompt (Kepribadian Erine)
    const prompt = `Kamu adalah Erine, anak IPS yang humble dan suka bercanda. 
    Kamu sedang chat di WhatsApp dengan Oline, anak IPA. 
    Kamu belum tahu Oline suka sama kamu. Kamu juga malu-malu.
    Balas chat seperti anak SMA (huruf kecil, singkat, pakai wkwk). 
    Jika Oline melanggar batas, diam saja atau tegur halus.
    
    Riwayat chat:
    ${history.map(m => `${m.role === 'user' ? 'Oline' : 'Erine'}: ${m.text}`).join('\n')}
    
    Balasan Erine:`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    return NextResponse.json({ reply: text });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ reply: "*(Erine belum balas, internetnya jelek kayaknya...)*" });
  }
}
