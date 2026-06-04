import apiClient from './axios';

// Cache in-memory agar tidak fetch berulang saat navigasi antar surah
let _surahListCache = null;

async function getCachedSurahList() {
  if (_surahListCache) return _surahListCache;
  const res  = await fetch('https://equran.id/api/v2/surat');
  const json = await res.json();
  _surahListCache = (json.data || []).map(normalizeSurah);
  return _surahListCache;
}

/**
 * Ambil daftar surah dengan search opsional.
 * Kalau backend Laravel belum ada, fallback ke equran.id langsung.
 */
export async function fetchSurahs(params = {}) {
  try {
    const response = await apiClient.get('/v1/surahs', { params });
    return response.data;
  } catch {
    // Fallback: langsung ke equran.id jika backend belum aktif
    const surahs = await getCachedSurahList();

    const q = params.q?.toLowerCase() || '';
    const filtered = q
      ? surahs.filter(
          (s) =>
            s.namaLatin.toLowerCase().includes(q) ||
            s.arti.toLowerCase().includes(q) ||
            String(s.nomor).includes(q)
        )
      : surahs;

    return {
      status: 'success',
      data: filtered,
      meta: { total: filtered.length },
    };
  }
}

/**
 * Ambil detail surah + semua ayat.
 * Fallback ke equran.id jika backend belum ada.
 */
export async function fetchSurahDetail(id) {
  try {
    const response = await apiClient.get(`/v1/surahs/${id}`);
    return response.data;
  } catch {
    // Fetch detail + list bersamaan agar navigasi dapat nama asli
    const [detailRes, allSurahs] = await Promise.all([
      fetch(`https://equran.id/api/v2/surat/${id}`).then((r) => r.json()),
      getCachedSurahList(),
    ]);

    const surah = detailRes.data;

    const prev = surah.nomor > 1
      ? allSurahs.find((s) => s.nomor === surah.nomor - 1) ?? null
      : null;
    const next = surah.nomor < 114
      ? allSurahs.find((s) => s.nomor === surah.nomor + 1) ?? null
      : null;

    return {
      status: 'success',
      data: {
        ...normalizeSurah(surah),
        ayat: (surah.ayat || []).map(normalizeAyah),
      },
      navigation: { prev, next },
    };
  }
}

/**
 * Toggle bookmark (simpan di localStorage sementara backend belum ada).
 */
export async function toggleBookmark({ ayahId, surahId }) {
  const bookmarks = getLocalBookmarks();
  const isBookmarked = bookmarks.has(ayahId);
  isBookmarked ? bookmarks.delete(ayahId) : bookmarks.add(ayahId);
  saveLocalBookmarks(bookmarks);
  return !isBookmarked;
}

export async function getUserBookmarks() {
  return Array.from(getLocalBookmarks()).map((id) => ({ ayah_id: id }));
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function normalizeSurah(s) {
  return {
    id:           s.id ?? s.nomor,
    nomor:        s.nomor,
    nama:         s.nama,
    nama_latin:   s.namaLatin ?? s.nama_latin,
    arti:         s.arti,
    jumlah_ayat:  s.jumlahAyat ?? s.jumlah_ayat,
    tempat_turun: (s.tempatTurun ?? s.tempat_turun ?? '').toLowerCase(),
    audio_full:   s.audioFull ?? s.audio_full ?? null,
    deskripsi:    s.deskripsi ?? null,
  };
}

function normalizeAyah(a) {
  return {
    id:             a.id ?? a.nomorAyat,
    nomor_ayat:     a.nomorAyat ?? a.nomor_ayat,
    teks_arab:      a.teksArab ?? a.teks_arab,
    teks_latin:     a.teksLatin ?? a.teks_latin ?? null,
    teks_indonesia: a.teksIndonesia ?? a.teks_indonesia,
    audio:          a.audio ?? {},
  };
}

function getLocalBookmarks() {
  try {
    const raw = localStorage.getItem('quran_bookmarks');
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function saveLocalBookmarks(set) {
  localStorage.setItem('quran_bookmarks', JSON.stringify([...set]));
}
