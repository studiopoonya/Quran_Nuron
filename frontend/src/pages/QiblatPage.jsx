import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Loader2, RefreshCw, Smartphone } from 'lucide-react';
import { BottomNav } from '@/components/layout/BottomNav';
import { cn } from '@/utils/cn';

const KAABA = { lat: 21.4225, lng: 39.8262 };

function calculateQibla(lat, lng) {
  const toRad = (d) => (d * Math.PI) / 180;
  const phi1 = toRad(lat);
  const phi2 = toRad(KAABA.lat);
  const dLng = toRad(KAABA.lng - lng);
  const y = Math.sin(dLng) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLng);
  return (Math.atan2(y, x) * (180 / Math.PI) + 360) % 360;
}

function Compass({ qiblaAngle, deviceHeading, hasHeading }) {
  const needleAngle = qiblaAngle;
  const ringRotation = hasHeading ? -deviceHeading : 0;

  const r = 42;
  const kaabaRad = ((qiblaAngle - 90) * Math.PI) / 180;
  const kaabaX = 50 + r * Math.cos(kaabaRad);
  const kaabaY = 50 + r * Math.sin(kaabaRad);

  const cardinals = [
    { label: 'U', deg: 0,   cls: 'text-red-600 font-extrabold' },
    { label: 'T', deg: 90,  cls: 'text-primary-800 font-bold' },
    { label: 'S', deg: 180, cls: 'text-primary-800 font-bold' },
    { label: 'B', deg: 270, cls: 'text-primary-800 font-bold' },
  ];

  return (
    <div className="relative w-56 h-56 mx-auto select-none">
      {/* Outer ring */}
      <div className="absolute inset-0 rounded-full bg-primary-50 shadow-xl shadow-blue-200/60" />

      {/* Compass ring with cardinal labels */}
      <div
        className="absolute inset-0 rounded-full transition-transform duration-100"
        style={{ transform: `rotate(${ringRotation}deg)` }}
      >
        {Array.from({ length: 72 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-full h-full flex justify-center"
            style={{ transform: `rotate(${i * 5}deg)` }}
          >
            <div
              className={cn(
                'rounded-full mt-1',
                i % 18 === 0
                  ? 'w-0.5 h-4 bg-primary-700'
                  : i % 9 === 0
                  ? 'w-px h-3 bg-primary-400'
                  : 'w-px h-2 bg-primary-200'
              )}
            />
          </div>
        ))}

        {cardinals.map(({ label, deg, cls }) => {
          const rad = ((deg - 90) * Math.PI) / 180;
          const x = 50 + 37 * Math.cos(rad);
          const y = 50 + 37 * Math.sin(rad);
          return (
            <span
              key={label}
              className={cn('absolute text-sm -translate-x-1/2 -translate-y-1/2', cls)}
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              {label}
            </span>
          );
        })}
      </div>

      {/* Inner white face */}
      <div className="absolute inset-6 rounded-full bg-white shadow-inner border border-gray-100" />

      {/* Qibla needle */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{ transform: `rotate(${needleAngle}deg)` }}
      >
        <div className="relative flex flex-col items-center" style={{ height: '100%' }}>
          <div className="absolute top-10 flex flex-col items-center">
            <div className="w-0 h-0 border-l-[5px] border-r-[5px] border-b-[12px] border-l-transparent border-r-transparent border-b-emerald-500" />
            <div className="w-1.5 h-20 bg-gradient-to-b from-emerald-500 to-emerald-400 rounded-b-sm" />
          </div>
          <div className="absolute bottom-10 flex flex-col items-center">
            <div className="w-1.5 h-16 bg-gradient-to-b from-red-400 to-red-500 rounded-t-sm" />
            <div className="w-0 h-0 border-l-[5px] border-r-[5px] border-t-[12px] border-l-transparent border-r-transparent border-t-red-500" />
          </div>
        </div>
      </div>

      {/* Center pivot */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-4 h-4 rounded-full bg-primary-900 shadow-md border-2 border-white z-10" />
      </div>

      {/* Ka'bah icon at qibla direction */}
      <div
        className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20"
        style={{ left: `${kaabaX}%`, top: `${kaabaY}%` }}
      >
        <span className="text-xl drop-shadow-md">🕋</span>
      </div>
    </div>
  );
}

export default function QiblatPage() {
  const navigate = useNavigate();

  const [coords, setCoords]               = useState(null);
  const [locationLabel, setLocationLabel] = useState('');
  const [qiblaAngle, setQiblaAngle]       = useState(0);
  const [deviceHeading, setDeviceHeading] = useState(0);
  const [hasHeading, setHasHeading]       = useState(false);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState('');
  const [isMobile, setIsMobile]           = useState(false);
  const cleanupRef = useRef(null);

  useEffect(() => {
    setIsMobile(/Android|iPhone|iPad|iPod/i.test(navigator.userAgent));
  }, []);

  const listenOrientation = () => {
    const handler = (e) => {
      let heading = e.webkitCompassHeading;
      if (heading == null && e.alpha != null) heading = (360 - e.alpha) % 360;
      if (heading != null) {
        setDeviceHeading(Math.round(heading));
        setHasHeading(true);
      }
    };
    window.addEventListener('deviceorientation', handler, true);
    cleanupRef.current = () =>
      window.removeEventListener('deviceorientation', handler, true);
  };

  const startCompass = () => {
    if (
      typeof DeviceOrientationEvent !== 'undefined' &&
      typeof DeviceOrientationEvent.requestPermission === 'function'
    ) {
      DeviceOrientationEvent.requestPermission()
        .then((state) => { if (state === 'granted') listenOrientation(); })
        .catch(() => {});
    } else if (window.DeviceOrientationEvent) {
      listenOrientation();
    }
  };

  const getLocation = () => {
    setLoading(true);
    setError('');

    if (!navigator.geolocation) {
      setError('Browser tidak mendukung geolokasi.');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ lat: latitude, lng: longitude });
        setQiblaAngle(Math.round(calculateQibla(latitude, longitude) * 10) / 10);

        try {
          const geo = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`,
            { headers: { 'Accept-Language': 'id' }, signal: AbortSignal.timeout(4000) }
          ).then((r) => r.json());
          const a = geo.address || {};
          setLocationLabel(a.county || a.city || a.town || 'Lokasi terdeteksi');
        } catch {
          setLocationLabel('Lokasi terdeteksi');
        }

        setLoading(false);
        startCompass();
      },
      (err) => {
        const msgs = {
          1: 'Izin lokasi ditolak. Aktifkan lokasi di browser.',
          2: 'Gagal mendapatkan posisi. Coba lagi.',
          3: 'Timeout. Pastikan GPS aktif.',
        };
        setError(msgs[err.code] || 'Gagal mendapatkan lokasi.');
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  useEffect(() => {
    getLocation();
    return () => cleanupRef.current?.();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const diff = ((qiblaAngle - deviceHeading + 540) % 360) - 180;
  const guide = hasHeading
    ? Math.abs(diff) < 5
      ? { text: 'Kamu sudah menghadap kiblat!', ok: true }
      : { text: `Putar ${Math.round(Math.abs(diff))}° ke ${diff > 0 ? 'kanan' : 'kiri'}`, ok: false }
    : null;

  return (
    <div className="min-h-screen bg-[#F4F6FC] pb-28 md:pb-8 animate-fade-in">

      {/* Header */}
      <header
        className="relative overflow-hidden px-4 pt-14 pb-5"
        style={{ background: 'linear-gradient(145deg,#0F172A 0%,#1E3A8A 50%,#2456B8 100%)' }}
      >
        <div className="relative flex items-center justify-center mb-2">
          <p className="text-white/60 text-xs font-semibold uppercase tracking-widest">
            Arah Qiblat
          </p>
          <button
            onClick={getLocation}
            disabled={loading}
            className="absolute right-0 w-9 h-9 rounded-xl flex items-center justify-center text-white active:scale-90 transition-all disabled:opacity-50"
            style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.15)' }}
          >
            <RefreshCw className={cn('w-4 h-4', loading && 'animate-spin')} />
          </button>
        </div>

        {locationLabel && (
          <div className="flex items-center justify-center gap-1.5 mt-2">
            <MapPin className="w-3.5 h-3.5 text-blue-300" />
            <p className="text-blue-300 text-xs truncate">{locationLabel}</p>
          </div>
        )}
      </header>

      <main className="px-4 mt-6 flex flex-col items-center pb-4">

        {loading && (
          <div className="flex flex-col items-center gap-3 py-20">
            <Loader2 className="w-10 h-10 text-primary-600 animate-spin" />
            <p className="text-gray-400 text-sm">Mendeteksi lokasi GPS...</p>
          </div>
        )}

        {!loading && error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center w-full max-w-sm">
            <p className="text-red-700 text-sm mb-4">{error}</p>
            <button
              onClick={getLocation}
              className="px-5 py-2 bg-primary-900 text-white rounded-xl text-sm font-semibold"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {!loading && !error && coords && (
          <>
            <Compass
              qiblaAngle={qiblaAngle}
              deviceHeading={deviceHeading}
              hasHeading={hasHeading}
            />

            {guide && (
              <div
                className={cn(
                  'w-full max-w-sm mt-4 px-4 py-3 rounded-2xl text-center text-sm font-semibold',
                  guide.ok ? 'bg-green-100 text-green-700' : 'bg-primary-100 text-primary-800'
                )}
              >
                {guide.ok ? '✅ ' : '🧭 '}
                {guide.text}
              </div>
            )}

            <div className="w-full max-w-sm mt-3 space-y-2">

              <div
                className="bg-white rounded-2xl px-4 py-3.5 flex items-center justify-between"
                style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.05)' }}
              >
                <div>
                  <p className="text-gray-400 text-xs">Arah Kiblat dari Utara</p>
                  <p className="text-primary-900 text-2xl font-bold">{qiblaAngle}&deg;</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center text-xl">
                  🕋
                </div>
              </div>

              {hasHeading && (
                <div
                  className="bg-white rounded-2xl px-4 py-3.5 flex items-center justify-between"
                  style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.05)' }}
                >
                  <div>
                    <p className="text-gray-400 text-xs">Arah Perangkat</p>
                    <p className="text-gray-800 text-2xl font-bold">{deviceHeading}&deg;</p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-xl">
                    📱
                  </div>
                </div>
              )}

              <div
                className="bg-white rounded-2xl px-4 py-3"
                style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.05)' }}
              >
                <p className="text-gray-400 text-xs mb-0.5">Koordinat Kamu</p>
                <p className="text-gray-600 text-sm font-mono">
                  {coords.lat.toFixed(6)}&deg;, {coords.lng.toFixed(6)}&deg;
                </p>
              </div>

              {!hasHeading && !isMobile && (
                <div className="bg-blue-50 border border-blue-100 rounded-2xl px-4 py-3 flex gap-3">
                  <Smartphone className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-blue-700 text-xs font-semibold">Buka di HP untuk kompas live</p>
                    <p className="text-blue-500 text-xs mt-0.5 leading-relaxed">
                      Desktop tidak punya sensor kompas. Arah {qiblaAngle}&deg; sudah dihitung
                      dari koordinat GPS &mdash; hadapkan diri ke arah tersebut dari Utara.
                    </p>
                  </div>
                </div>
              )}

              {!hasHeading && isMobile && (
                <button
                  onClick={startCompass}
                  className="w-full py-3 bg-primary-900 text-white rounded-2xl text-sm font-semibold
                             hover:bg-primary-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Smartphone className="w-4 h-4" />
                  Aktifkan Kompas Perangkat
                </button>
              )}
            </div>
          </>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
