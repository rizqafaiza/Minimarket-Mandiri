import ai from './src/llm.js';

const MODEL = 'gemini-3.5-flash-lite';   // tanpa awalan "models/"

console.log('Mengirim pertanyaan...');
const mulai = Date.now();

try {
  const hasil = await ai.models.generateContent({
    model: MODEL,
    contents: 'Sebutkan ibu kota Indonesia',
    config: { abortSignal: AbortSignal.timeout(60000) },
  });

  console.log('Waktu:', (Date.now() - mulai) / 1000, 'detik');

  if (hasil.text) {
    console.log('Jawaban:', hasil.text);
  } else {
    console.log('Teks kosong. Isi balasan:');
    console.log(JSON.stringify(hasil.candidates?.[0], null, 2));
  }
} catch (err) {
  console.log('ERROR:', err.message);
}

process.exit(0);