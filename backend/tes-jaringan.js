import 'dotenv/config';

const key = process.env.GEMINI_API_KEY;
console.log('Key terbaca?', key ? 'ADA' : 'KOSONG');

try {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`,
    { signal: AbortSignal.timeout(15000) }
  );
  console.log('Status HTTP:', res.status);

  const data = await res.json();
  if (!res.ok) {
    console.log('Pesan Google:', data.error?.message);
  } else {
    const nama = data.models
      .filter((m) => m.supportedGenerationMethods?.includes('generateContent'))
      .map((m) => m.name);
    console.log('Model yang bisa dipakai:\n', nama.join('\n'));
  }
} catch (err) {
  console.log('GAGAL:', err.message);
  console.log('Penyebab:', err.cause?.code || err.cause?.message || '-');
}
process.exit(0);