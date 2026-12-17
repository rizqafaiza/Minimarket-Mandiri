import 'dotenv/config';
import {GoogleGenAI} from '@google/genai';

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

export async function TanyaGemini({instruksi,prompt,riwayat}){
    const hasil = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: [
            ...riwayat.map((r) => ({ role: r.role, parts: [{ text: r.text }] })),
            { role: 'user', parts: [{ text: prompt }] },
        ],
        config: {
            systemInstruction: instruksi
        }
    });

    if(!hasil.text) throw new Error('Chatbot sedang sibuk, coba lagi dalam beberapa saat');
    return hasil.text;
}