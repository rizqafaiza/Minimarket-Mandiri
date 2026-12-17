import { useEffect, useRef, useState } from 'react';

const SAPAAN = {
  peran: 'bot',
  isi: 'Halo! 👋 Saya asisten Toko Kelontong. Tanya soal stok, harga, jam buka, atau cara booking ya.',
};
const SARAN = ['Apakah ada telur?', 'Jam buka toko', 'Cara booking'];
const MAKS_RIWAYAT = 8; 

const hijau = '#1f7a4d';
const hijauMuda = '#2e9e68';

const gaya = {
  panel: {
    width: '100%',
    maxWidth: 720,
    height: 'min(620px, 75vh)',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    background: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    border: '1px solid #d5e8dc',
    boxShadow: '0 2px 12px rgba(0,0,0,0.12)',
  },
  kepala: {
    padding: '12px 16px',
    background: `linear-gradient(135deg, ${hijau}, ${hijauMuda})`,
    color: '#fff',
    display: 'flex',
    flexDirection: 'column',
  },
  kepalaKecil: { opacity: 0.85, fontSize: '0.8rem' },
  isi: {
    flex: 1,
    overflowY: 'auto',
    padding: 14,
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    background: '#f1f8f4',
  },
  gelembung: {
    maxWidth: '82%',
    padding: '9px 13px',
    borderRadius: 14,
    fontSize: '0.95rem',
    lineHeight: 1.4,
    whiteSpace: 'pre-wrap', 
    overflowWrap: 'anywhere',
  },
  user: {
    alignSelf: 'flex-end',
    background: hijau,
    color: '#fff',
    borderBottomRightRadius: 4,
  },
  bot: {
    alignSelf: 'flex-start',
    background: '#fff',
    color: '#222',
    border: '1px solid #d5e8dc',
    borderBottomLeftRadius: 4,
  },
  error: {
    background: '#fdecea',
    border: '1px solid #f5c6c0',
    color: '#a93226',
  },
  mengetik: { fontStyle: 'italic', color: '#5f7d6c' },
  saran: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 6,
    padding: '8px 14px',
    background: '#f1f8f4',
  },
  tombolSaran: {
    padding: '6px 12px',
    fontSize: '0.85rem',
    background: '#fff',
    color: hijau,
    border: `1px solid ${hijau}`,
    borderRadius: 999,
    cursor: 'pointer',
  },
  form: {
    display: 'flex',
    gap: 8,
    padding: 10,
    background: '#fff',
    borderTop: '1px solid #e3ece6',
  },
  input: {
    flex: 1,
    minWidth: 0,
    padding: '9px 14px',
    border: '1px solid #ccc',
    borderRadius: 999,
    fontSize: '1rem',
  },
  tombolKirim: {
    padding: '9px 18px',
    border: 0,
    borderRadius: 999,
    background: hijau,
    color: '#fff',
    fontSize: '1rem',
    cursor: 'pointer',
  },
};


function gayaGelembung(p) {
  return {
    ...gaya.gelembung,
    ...(p.peran === 'user' ? gaya.user : gaya.bot),
    ...(p.error ? gaya.error : {}),
  };
}

export default function Chatbot() {
  const [pesan, setPesan] = useState([SAPAAN]);
  const [teks, setTeks] = useState('');
  const [mengirim, setMengirim] = useState(false);
  const dasar = useRef(null);

  useEffect(() => {
    dasar.current?.scrollIntoView({ behavior: 'smooth' });
  }, [pesan, mengirim]);

  async function kirim(isi) {
    const prompt = isi.trim();
    if (!prompt || mengirim) return;

    // Ingatan: percakapan SEBELUM pesan ini, tanpa sapaan dan pesan error.
    // Format role mengikuti Gemini: 'user' atau 'model'.
    const riwayat = pesan
      .filter((p) => p !== SAPAAN && !p.error)
      .slice(-MAKS_RIWAYAT)
      .map((p) => ({ role: p.peran === 'user' ? 'user' : 'model', text: p.isi }));

    setPesan((lama) => [...lama, { peran: 'user', isi: prompt }]);
    setTeks('');
    setMengirim(true);

    let balasan;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/chatbot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, riwayat }),
        signal: AbortSignal.timeout(30000),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.jawaban) {
        balasan = { peran: 'bot', isi: data.jawaban };
      } else {
        balasan = {
          peran: 'bot',
          isi: data.pesan || 'Maaf, terjadi kesalahan. Coba lagi sebentar.',
          error: true,
        };
      }
    } catch {
      balasan = {
        peran: 'bot',
        isi: 'Maaf, chatbot tidak bisa dihubungi. Periksa koneksi lalu coba lagi.',
        error: true,
      };
    }

    setPesan((lama) => [...lama, balasan]);
    setMengirim(false);
  }

  function handleSubmit(e) {
    e.preventDefault();
    kirim(teks);
  }

  const tombolKirimNonaktif = mengirim || !teks.trim();

  return (
    <section style={gaya.panel} aria-label="Chatbot toko">
      <header style={gaya.kepala}>
        <strong>Asisten Toko</strong>
        <small style={gaya.kepalaKecil}>Tanya stok &amp; harga barang</small>
      </header>

      <div style={gaya.isi}>
        {pesan.map((p, i) => (
          <div key={i} style={gayaGelembung(p)}>
            {p.isi}
          </div>
        ))}

        {mengirim && (
          <div style={{ ...gayaGelembung({ peran: 'bot' }), ...gaya.mengetik }}>
            Sedang mengetik...
          </div>
        )}
        <div ref={dasar} />
      </div>

      {pesan.length === 1 && (
        <div style={gaya.saran}>
          {SARAN.map((s) => (
            <button key={s} type="button" style={gaya.tombolSaran} onClick={() => kirim(s)}>
              {s}
            </button>
          ))}
        </div>
      )}

      <form style={gaya.form} onSubmit={handleSubmit}>
        <input
          style={gaya.input}
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          placeholder="Ketik pertanyaan..."
          maxLength={500}
          disabled={mengirim}
        />
        <button
          type="submit"
          disabled={tombolKirimNonaktif}
          style={{
            ...gaya.tombolKirim,
            opacity: tombolKirimNonaktif ? 0.6 : 1,
            cursor: tombolKirimNonaktif ? 'not-allowed' : 'pointer',
          }}
        >
          Kirim
        </button>
      </form>
    </section>
  );
}