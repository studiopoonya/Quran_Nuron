import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, MapPin, Search, X, Loader2, RefreshCw, Moon, Sunrise, Sun, Cloud, Sunset, Stars, Check } from 'lucide-react';
import { BottomNav } from '@/components/layout/BottomNav';
import { cn } from '@/utils/cn';

// â"€â"€ Constants â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
const PRAYERS = [
  { key: 'imsak',   label: 'Imsak',   Icon: Moon,    iconBg: '#EDE9FE', iconColor: '#6D28D9' },
  { key: 'subuh',   label: 'Subuh',   Icon: Sunrise, iconBg: '#FFF7ED', iconColor: '#C2410C' },
  { key: 'dhuha',   label: 'Dhuha',   Icon: Sun,     iconBg: '#FEFCE8', iconColor: '#A16207' },
  { key: 'dzuhur',  label: 'Dzuhur',  Icon: Sun,     iconBg: '#FEF3C7', iconColor: '#D97706' },
  { key: 'ashar',   label: 'Ashar',   Icon: Cloud,   iconBg: '#EFF6FF', iconColor: '#2563EB' },
  { key: 'maghrib', label: 'Maghrib', Icon: Sunset,  iconBg: '#FFF1F2', iconColor: '#E11D48' },
  { key: 'isya',    label: "Isya'",   Icon: Stars,   iconBg: '#F5F3FF', iconColor: '#7C3AED' },
];
const DAYS_ID   = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const MONTHS_ID = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];

const TTL = {
  cities:   7 * 24 * 3600_000,  // 7 hari
  schedule: 24 * 3600_000,       // 24 jam
  lastCity: 30 * 24 * 3600_000,  // 30 hari
};

// â"€â"€ Cache helpers (localStorage) â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
function cacheGet(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const { v, exp } = JSON.parse(raw);
    if (Date.now() > exp) { localStorage.removeItem(key); return null; }
    return v;
  } catch { return null; }
}
function cacheSet(key, value, ttl) {
  try { localStorage.setItem(key, JSON.stringify({ v: value, exp: Date.now() + ttl })); }
  catch {}
}

// â"€â"€ Date helpers â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function scheduleUrl(cityId) {
  const d = new Date();
  return `https://api.myquran.com/v1/sholat/jadwal/${cityId}/${d.getFullYear()}/${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}`;
}

// â"€â"€ Time helpers â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
function toMins(t = '') { const [h,m] = t.split(':').map(Number); return h*60+m; }
function nowMins() { const n = new Date(); return n.getHours()*60+n.getMinutes(); }
function countdown(left) {
  if (left <= 0) return '--';
  const h = Math.floor(left/60), m = left%60;
  if (!h) return `${m} menit lagi`;
  if (!m) return `${h} jam lagi`;
  return `${h} jam ${m} menit lagi`;
}

// â"€â"€ City matching â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
function norm(s = '') {
  return s.toLowerCase().replace(/kabupaten|kota|kab\.|administratif/g,'').replace(/\s+/g,' ').trim();
}
function matchCity(cities, label) {
  const n = norm(label);
  return cities.find(c => norm(c.lokasi).includes(n) || n.includes(norm(c.lokasi).split(' ')[0])) || null;
}

// â"€â"€ Fast IP-based geolocation (no permission, ~200ms) â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
async function getLocationByIP() {
  const res  = await fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(3000) });
  const data = await res.json();
  return { city: data.city || '', region: data.region || '' };
}

// â"€â"€ Fetch cities list with 7-day cache â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
async function fetchCities() {
  const cached = cacheGet('shalat_cities');
  if (cached) return cached;
  const json = await fetch('https://api.myquran.com/v1/sholat/kota/semua').then(r => r.json());
  const data = json.data || [];
  cacheSet('shalat_cities', data, TTL.cities);
  return data;
}

// â"€â"€ Fetch schedule with 24-hour cache per city+date â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
async function fetchSchedule(cityId) {
  const cacheKey = `shalat_sch_${cityId}_${todayKey()}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;
  const json = await fetch(scheduleUrl(cityId)).then(r => r.json());
  if (!json.data?.jadwal) throw new Error('Jadwal tidak ditemukan.');
  const result = { jadwal: json.data.jadwal, lokasi: json.data.lokasi || '' };
  cacheSet(cacheKey, result, TTL.schedule);
  return result;
}

// â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
export default function ShalatPage() {
  const navigate = useNavigate();

  const [now, setNow]           = useState(new Date());
  const [schedule, setSchedule] = useState(null);
  const [cities, setCities]     = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);
  const [locationLabel, setLocationLabel] = useState('');
  const [loading, setLoading]   = useState(false);   // false by default = no full-page spinner
  const [error, setError]       = useState('');
  const [showPicker, setShowPicker] = useState(false);
  const [search, setSearch]     = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const didAutoLoad = useRef(false);

  // Tick clock
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // â"€â"€ Load jadwal dari city yang dipilih â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
  const loadSchedule = useCallback(async (city, forceRefresh = false) => {
    if (!city) return;
    setError('');

    // Hapus cache jika force refresh
    if (forceRefresh) {
      localStorage.removeItem(`shalat_sch_${city.id}_${todayKey()}`);
      setIsRefreshing(true);
    } else if (!schedule) {
      setLoading(true);
    }

    try {
      const data = await fetchSchedule(city.id);
      setSchedule(data.jadwal);
      if (data.lokasi) setLocationLabel(data.lokasi);
    } catch (e) {
      setError(e.message || 'Gagal memuat jadwal.');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [schedule]);

  // â"€â"€ Main init: cache-first â†' IP geo â†' GPS fallback â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
  useEffect(() => {
    if (didAutoLoad.current) return;
    didAutoLoad.current = true;

    async function init() {
      // STEP 1: Cek city terakhir di cache â†' tampilkan langsung tanpa spinner
      const lastCity = cacheGet('shalat_last_city');
      if (lastCity) {
        setSelectedCity(lastCity);
        setLocationLabel(lastCity.lokasi);
        await loadSchedule(lastCity);  // instant if schedule cached
        // Lanjut auto-detect di background (silent update)
        detectAndUpdate(lastCity);
        return;
      }

      // STEP 2: Tidak ada cache â†' loading state, detect lokasi
      setLoading(true);
      detectAndUpdate(null);
    }

    // Detect via IP (fast) â†' match city â†' fetch schedule
    async function detectAndUpdate(currentCity) {
      try {
        // Parallel: IP geo + cities list
        const [ipData, citiesList] = await Promise.all([
          getLocationByIP().catch(() => null),
          fetchCities(),
        ]);
        setCities(citiesList);

        let matched = currentCity;

        if (ipData) {
          const label = ipData.city || ipData.region;
          if (label) {
            const found = matchCity(citiesList, label);
            if (found && found.id !== currentCity?.id) {
              matched = found;
              setSelectedCity(found);
              setLocationLabel(found.lokasi);
              cacheSet('shalat_last_city', found, TTL.lastCity);
              await loadSchedule(found);
            } else if (!currentCity) {
              setLocationLabel(label + ' (tidak ditemukan)');
              setLoading(false);
            }
          }
        }

        // STEP 3: GPS sebagai fallback akurasi lebih tinggi (background, low accuracy)
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            async (pos) => {
              const { latitude, longitude } = pos.coords;
              try {
                const geo = await fetch(
                  `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`,
                  { headers: { 'Accept-Language': 'id' }, signal: AbortSignal.timeout(4000) }
                ).then(r => r.json());
                const addr = geo.address || {};
                const label = addr.county || addr.city || addr.town || '';
                if (label) {
                  const found = matchCity(citiesList, label);
                  if (found && found.id !== matched?.id) {
                    setSelectedCity(found);
                    setLocationLabel(found.lokasi);
                    cacheSet('shalat_last_city', found, TTL.lastCity);
                    await loadSchedule(found);
                  }
                }
              } catch {}
            },
            () => {},
            { enableHighAccuracy: false, timeout: 5000, maximumAge: 10 * 60_000 }
          );
        }
      } catch {
        setLoading(false);
        setError('Gagal mendeteksi lokasi. Pilih kota manual.');
      }
    }

    init();
  }, []); // eslint-disable-line

  // Ketika city dipilih manual dari picker
  const handleSelectCity = useCallback((city) => {
    setSelectedCity(city);
    setLocationLabel(city.lokasi);
    setShowPicker(false);
    setSearch('');
    cacheSet('shalat_last_city', city, TTL.lastCity);
    loadSchedule(city);
  }, [loadSchedule]);

  // Refresh manual
  const handleRefresh = useCallback(() => {
    if (selectedCity) loadSchedule(selectedCity, true);
  }, [selectedCity, loadSchedule]);

  // Hitung prayer berikutnya
  const curMins    = nowMins();
  const nextPrayer = schedule ? PRAYERS.find(p => toMins(schedule[p.key]) > curMins) : null;
  const nextLeft   = nextPrayer ? toMins(schedule[nextPrayer.key]) - curMins : 0;

  const filteredCities = cities
    .filter(c => c.lokasi.toLowerCase().includes(search.toLowerCase()))
    .slice(0, 60);

  const d = now;
  const dateStr = `${DAYS_ID[d.getDay()]}, ${d.getDate()} ${MONTHS_ID[d.getMonth()]} ${d.getFullYear()}`;
  const timeStr = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`;

  // â"€â"€ Render â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
  return (
    <div className="min-h-screen bg-[#F4F6FC] pb-24 md:pb-8 animate-fade-in">

      {/* Header */}
      <header className="bg-primary-900 px-4 pt-5 pb-5">
        <div className="relative flex items-center justify-center mb-4">
          <p className="text-white/60 text-xs font-semibold uppercase tracking-widest">Jadwal Shalat</p>
          <button onClick={handleRefresh} disabled={isRefreshing || !selectedCity}
            className="absolute right-0 w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white
                       hover:bg-white/20 active:scale-90 transition-all disabled:opacity-40">
            <RefreshCw className={cn('w-4 h-4', isRefreshing && 'animate-spin')} />
          </button>
        </div>

        {/* Clock */}
        <div className="text-center mb-4">
          <p className="text-white text-4xl font-bold tracking-tight font-mono tabular-nums">{timeStr}</p>
          <p className="text-primary-200 text-sm mt-1">{dateStr}</p>
        </div>

        {/* Location button */}
        <button onClick={() => setShowPicker(true)}
          className="w-full flex items-center gap-2 bg-white/10 border border-white/20 rounded-xl
                     px-4 py-2.5 hover:bg-white/20 transition-colors">
          <MapPin className="w-4 h-4 text-primary-200 flex-shrink-0" />
          <span className="text-white text-sm flex-1 truncate text-left">
            {locationLabel || 'Pilih kota...'}
          </span>
          <Search className="w-3.5 h-3.5 text-primary-300 flex-shrink-0" />
        </button>
      </header>

      <main className="px-4 mt-4 space-y-3">

        {/* Next prayer highlight â€" tampil instan dari cache */}
        {schedule && nextPrayer && (
          <div className="bg-primary-900 rounded-2xl p-5 shadow-md">
            <p className="text-primary-200 text-xs font-semibold uppercase tracking-widest mb-1">
              Shalat Berikutnya
            </p>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white text-2xl font-bold">{nextPrayer.label}</p>
                <p className="text-primary-200 text-sm mt-0.5">{countdown(nextLeft)}</p>
              </div>
              <p className="text-white text-3xl font-bold font-mono tabular-nums">
                {schedule[nextPrayer.key]}
              </p>
            </div>
          </div>
        )}

        {/* Full loading â€" hanya tampil jika belum ada data sama sekali */}
        {loading && !schedule && (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
            <p className="text-gray-400 text-sm">Mendeteksi lokasi...</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && !schedule && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-5 text-center">
            <p className="text-red-700 text-sm mb-3">{error}</p>
            <button onClick={() => setShowPicker(true)}
              className="px-4 py-2 bg-primary-900 text-white rounded-xl text-sm font-semibold">
              Pilih Kota Manual
            </button>
          </div>
        )}

        {/* No city */}
        {!loading && !schedule && !error && (
          <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-gray-100">
            <p className="text-4xl mb-3">🕌</p>
            <p className="text-gray-700 font-semibold mb-1">Pilih Kota</p>
            <p className="text-gray-400 text-sm mb-4">Pilih kota untuk melihat jadwal</p>
            <button onClick={() => setShowPicker(true)}
              className="px-5 py-2.5 bg-primary-900 text-white rounded-xl text-sm font-semibold">
              Cari Kota
            </button>
          </div>
        )}

        {/* Prayer list */}
        {schedule && (
          <div className="bg-white rounded-2xl overflow-hidden divide-y divide-gray-50"
            style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.05)' }}>
            {PRAYERS.map((p, i) => {
              const time   = schedule[p.key];
              const mins   = toMins(time);
              const isPast = mins > 0 && mins < curMins;
              const isNext = nextPrayer?.key === p.key;
              return (
                <div key={p.key}
                  className={cn('flex items-center px-4 py-3.5 transition-colors animate-slide-left', isNext && 'bg-primary-50')}
                  style={{ animationDelay: `${i * 60}ms` }}
                  style={isNext ? { borderLeft: '3px solid #1E3A8A' } : {}}
                >
                  {/* Icon */}
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: isPast && !isNext ? '#F9FAFB' : p.iconBg }}
                  >
                    <p.Icon
                      className="w-5 h-5"
                      style={{ color: isPast && !isNext ? '#D1D5DB' : p.iconColor }}
                      strokeWidth={1.75}
                    />
                  </div>

                  {/* Label */}
                  <div className="flex-1 ml-3">
                    <p className={cn('font-semibold text-sm',
                      isNext ? 'text-primary-900' : isPast ? 'text-gray-300' : 'text-gray-800')}>
                      {p.label}
                    </p>
                    {isNext && (
                      <p className="text-primary-500 text-xs mt-0.5 font-medium">{countdown(nextLeft)}</p>
                    )}
                  </div>

                  {/* Time */}
                  <p className={cn('font-bold text-base font-mono tabular-nums',
                    isNext ? 'text-primary-900' : isPast ? 'text-gray-200' : 'text-gray-700')}>
                    {time || '--'}
                  </p>

                  {/* Status indicator */}
                  {isPast && !isNext && (
                    <span className="ml-3 w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-green-600" strokeWidth={3} />
                    </span>
                  )}
                  {isNext && (
                    <span className="ml-3 w-2 h-2 rounded-full bg-primary-900 animate-pulse flex-shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Refresh indicator */}
        {isRefreshing && (
          <p className="text-center text-gray-400 text-xs py-2 flex items-center justify-center gap-2">
            <Loader2 className="w-3 h-3 animate-spin" /> Memperbarui jadwal...
          </p>
        )}
      </main>

      {/* City picker modal */}
      {showPicker && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={e => e.target === e.currentTarget && setShowPicker(false)}>
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">Pilih Kota</h3>
              <button onClick={() => setShowPicker(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-4 py-3 border-b border-gray-100">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input autoFocus value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Cari nama kota..."
                  className="w-full h-10 pl-9 pr-4 bg-gray-50 rounded-xl text-sm border border-gray-200
                             focus:outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
            </div>
            <div className="overflow-y-auto flex-1 divide-y divide-gray-50">
              {cities.length === 0 ? (
                <div className="flex items-center justify-center py-8 gap-2 text-gray-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <p className="text-sm">Memuat daftar kota...</p>
                </div>
              ) : filteredCities.length === 0 ? (
                <p className="text-center text-gray-400 text-sm py-8">Kota tidak ditemukan</p>
              ) : (
                filteredCities.map(city => (
                  <button key={city.id} onClick={() => handleSelectCity(city)}
                    className={cn(
                      'w-full px-5 py-3 text-left text-sm hover:bg-gray-50 transition-colors',
                      selectedCity?.id === city.id && 'bg-primary-50 text-primary-900 font-semibold'
                    )}>
                    {city.lokasi}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}

