import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Loader2, RotateCcw } from 'lucide-react';
import { cn } from '@/utils/cn';

const TOTAL = 10;

async function buildQuestions() {
  const listRes   = await fetch('https://equran.id/api/v2/surat');
  const allSurahs = (await listRes.json()).data || [];

  const shuffled  = [...allSurahs].sort(() => Math.random() - 0.5).slice(0, 20);
  const questions = [];

  for (const s of shuffled) {
    if (questions.length >= TOTAL) break;

    const detail = await fetch(`https://equran.id/api/v2/surat/${s.nomor}`)
      .then(r => r.json()).then(j => j.data);
    if (!detail?.ayat || detail.ayat.length < 3) continue;

    const ayat = detail.ayat;
    // Pick random ayah (not the last one so there's a "next")
    const idx    = Math.floor(Math.random() * (ayat.length - 1));
    const cur    = ayat[idx];
    const nxt    = ayat[idx + 1];

    // 2 wrong options from same surah (excluding cur and nxt)
    const pool  = ayat.filter(a => a.nomorAyat !== cur.nomorAyat && a.nomorAyat !== nxt.nomorAyat);
    if (pool.length < 2) continue;
    const wrongs = [...pool].sort(() => Math.random() - 0.5).slice(0, 2)
      .map(a => ({ teksArab: a.teksArab, correct: false }));

    const options = [{ teksArab: nxt.teksArab, correct: true }, ...wrongs]
      .sort(() => Math.random() - 0.5);

    questions.push({
      surahName:   detail.namaLatin,
      curNomor:    cur.nomorAyat,
      curArab:     cur.teksArab,
      curIndo:     cur.teksIndonesia,
      options,
    });
  }
  return questions.slice(0, TOTAL);
}

export default function GameSambungAyatPage() {
  const navigate = useNavigate();

  const [phase, setPhase]       = useState('loading');
  const [questions, setQuestions] = useState([]);
  const [index, setIndex]       = useState(0);
  const [score, setScore]       = useState(0);
  const [selected, setSelected] = useState(null); // index in options array
  const [error, setError]       = useState('');

  const load = useCallback(async () => {
    setPhase('loading'); setError('');
    try {
      const qs = await buildQuestions();
      if (qs.length < 3) throw new Error('Tidak cukup data soal.');
      setQuestions(qs);
      setIndex(0); setScore(0); setSelected(null);
      setPhase('playing');
    } catch (e) {
      setError(e.message || 'Gagal memuat soal.');
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const q = questions[index];

  const pick = (i) => {
    if (selected !== null) return;
    setSelected(i);
    if (q.options[i].correct) setScore(s => s + 1);
  };

  const next = () => {
    setSelected(null);
    if (index + 1 >= questions.length) setPhase('finished');
    else setIndex(i => i + 1);
  };

  const restart = () => load();

  // â"€â"€ Finished â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
  if (phase === 'finished') {
    const pct = Math.round((score / TOTAL) * 100);
    return (
      <div className="min-h-screen bg-[#F4F6FC] flex flex-col">
        <header className="bg-primary-900 px-4 pt-5 pb-6 flex items-center gap-3">
          <button onClick={() => navigate('/game')}
            className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-white font-bold">Sambung Ayat</h1>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          <p className="text-6xl mb-4">{pct >= 80 ? '🌟' : pct >= 50 ? '😊' : '💪'}</p>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Permainan Selesai!</h2>
          <p className="text-gray-500 text-sm mb-6">Hasil akhirmu</p>
          <div className="bg-emerald-600 rounded-3xl px-12 py-8 mb-8 shadow-lg">
            <p className="text-emerald-100 text-sm mb-1">Skor Kamu</p>
            <p className="text-white text-5xl font-bold">{score}<span className="text-emerald-300 text-2xl">/{TOTAL}</span></p>
            <p className="text-emerald-100 text-sm mt-1">{pct}% benar</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => navigate('/game')}
              className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50">
              Kembali
            </button>
            <button onClick={restart}
              className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700">
              <RotateCcw className="w-4 h-4" /> Main Lagi
            </button>
          </div>
        </div>
      </div>
    );
  }

  // â"€â"€ Loading â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
  if (phase === 'loading') {
    return (
      <div className="min-h-screen bg-[#F4F6FC] flex flex-col">
        <header className="bg-primary-900 px-4 pt-5 pb-6 flex items-center gap-3">
          <button onClick={() => navigate('/game')}
            className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-white font-bold">Sambung Ayat</h1>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          {error ? (
            <>
              <p className="text-red-600 text-sm">{error}</p>
              <button onClick={load} className="px-5 py-2.5 bg-primary-900 text-white rounded-xl text-sm font-semibold">
                Coba Lagi
              </button>
            </>
          ) : (
            <>
              <Loader2 className="w-10 h-10 text-emerald-600 animate-spin" />
              <p className="text-gray-500 text-sm">Menyiapkan {TOTAL} soal...</p>
            </>
          )}
        </div>
      </div>
    );
  }

  // â"€â"€ Playing â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
  const progress = ((index + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-[#F4F6FC] flex flex-col pb-6">
      <header className="bg-primary-900 px-4 pt-5 pb-4">
        <div className="flex items-center justify-between mb-3">
          <button onClick={() => navigate('/game')}
            className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white
                       hover:bg-white/20 active:scale-90 transition-all">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <p className="text-white font-semibold text-sm">Sambung Ayat</p>
          <div className="bg-white/10 px-3 py-1 rounded-full">
            <p className="text-white text-xs font-bold">Skor: {score}</p>
          </div>
        </div>
        <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
          <div className="h-full bg-emerald-400 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }} />
        </div>
        <p className="text-primary-200 text-xs mt-1.5 text-right">
          Soal {index + 1} / {questions.length}
        </p>
      </header>

      <div className="flex-1 px-4 mt-4 space-y-4 overflow-y-auto">

        {/* Current ayah card */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <p className="text-gray-400 text-xs font-semibold uppercase tracking-widest mb-1">
            Lanjutan dari {q.surahName} â€¢ Ayat {q.curNomor}
          </p>
          <p className="font-arabic text-right text-2xl leading-[2.8] text-gray-900 mb-3" dir="rtl" lang="ar">
            {q.curArab}
          </p>
          <div className="border-t border-gray-100 pt-3">
            <p className="text-gray-500 text-sm italic">{q.curIndo}</p>
          </div>
        </div>

        {/* Options */}
        <div className="space-y-2">
          <p className="text-gray-500 text-xs font-semibold uppercase tracking-widest px-1">
            Pilih lanjutan ayat yang benar:
          </p>
          {q.options.map((opt, i) => {
            const isPicked   = selected === i;
            const showResult = selected !== null;
            return (
              <button key={i} onClick={() => pick(i)} disabled={selected !== null}
                className={cn(
                  'w-full text-right px-4 py-4 rounded-2xl border-2 transition-all duration-200',
                  !showResult
                    ? 'bg-white border-gray-100 hover:border-emerald-300 hover:bg-emerald-50'
                    : opt.correct
                    ? 'bg-green-50 border-green-400'
                    : isPicked
                    ? 'bg-red-50 border-red-400'
                    : 'bg-white border-gray-100 opacity-50'
                )}>
                <div className="flex items-start gap-3">
                  <span className={cn(
                    'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-1',
                    !showResult ? 'bg-gray-100 text-gray-500' :
                    opt.correct ? 'bg-green-500 text-white' :
                    isPicked    ? 'bg-red-500 text-white' :
                                  'bg-gray-100 text-gray-400'
                  )}>
                    {!showResult ? String.fromCharCode(65 + i) :
                     opt.correct ? 'âœ"' : isPicked ? 'âœ--' : String.fromCharCode(65 + i)}
                  </span>
                  <p className="font-arabic text-right text-lg leading-[2.2] text-gray-900 flex-1" dir="rtl" lang="ar">
                    {opt.teksArab}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Next button */}
        {selected !== null && (
          <button onClick={next}
            className="w-full py-3.5 bg-emerald-600 text-white rounded-2xl font-semibold text-sm
                       hover:bg-emerald-700 active:scale-[0.98] transition-all animate-fade-in">
            {index + 1 >= questions.length ? 'Lihat Hasil' : 'Soal Berikutnya â†''}
          </button>
        )}
      </div>
    </div>
  );
}

