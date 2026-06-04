import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Loader2, BookOpen, UserRound } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const { login, loginAsGuest } = useAuth();
  const navigate   = useNavigate();
  const location   = useLocation();

  const [form, setForm]         = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  const redirectTo = location.state?.from?.pathname || null;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { setError('Email dan password wajib diisi.'); return; }
    setLoading(true); setError('');
    try {
      const user = await login(form.email, form.password);
      if (redirectTo && redirectTo !== '/login') navigate(redirectTo, { replace: true });
      else navigate(user.role === 'admin' ? '/admin' : '/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: 'linear-gradient(160deg,#0F172A 0%,#1E3A8A 45%,#1a4fa8 75%,#2456B8 100%)' }}
    >
      {/* Decorative orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full"
          style={{ background: 'radial-gradient(circle,rgba(96,165,250,0.18) 0%,transparent 70%)', transform: 'translate(20%,-20%)' }} />
        <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full"
          style={{ background: 'radial-gradient(circle,rgba(167,139,250,0.14) 0%,transparent 70%)', transform: 'translate(-25%,25%)' }} />
      </div>

      {/* Top section -- branding */}
      <div className="relative flex flex-col items-center justify-center pt-20 pb-10 px-6">
        {/* Icon */}
        <div className="w-18 h-18 rounded-3xl flex items-center justify-center mb-5"
          style={{
            background: 'rgba(255,255,255,0.12)',
            border: '1px solid rgba(255,255,255,0.2)',
            width: '72px', height: '72px',
            backdropFilter: 'blur(8px)',
          }}>
          <BookOpen className="w-9 h-9 text-white" strokeWidth={1.75} />
        </div>
        <h1 className="text-white text-2xl font-bold tracking-tight">Quran Nuwron</h1>
        <p className="font-arabic text-white/50 text-xl mt-1 leading-none" dir="rtl" lang="ar">
          قُرْآن النُّور
        </p>
        <p className="text-blue-300 text-sm mt-3">Baca, hafal, dan pahami Al-Quran</p>
      </div>

      {/* Bottom card -- form */}
      <div className="relative flex-1 bg-[#F4F6FC] rounded-t-3xl px-5 pt-8 pb-10">

        <h2 className="text-gray-900 text-2xl font-bold mb-1">Selamat Datang</h2>
        <p className="text-gray-400 text-sm mb-6">
          Belum punya akun?{' '}
          <Link to="/register" className="text-primary-700 font-semibold">
            Daftar sekarang
          </Link>
        </p>

        {/* Error */}
        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl
                          text-red-700 text-sm animate-fade-in">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label className="block text-gray-600 text-xs font-semibold uppercase tracking-wider mb-2">
              Email
            </label>
            <input
              type="email" name="email"
              value={form.email} onChange={handleChange}
              placeholder="contoh@email.com"
              autoComplete="email"
              className="w-full h-12 px-4 bg-white border border-gray-100 rounded-xl text-sm
                         text-gray-900 placeholder-gray-300
                         focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
              style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-gray-600 text-xs font-semibold uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'} name="password"
                value={form.password} onChange={handleChange}
                placeholder="Masukkan password"
                autoComplete="current-password"
                className="w-full h-12 px-4 pr-12 bg-white border border-gray-100 rounded-xl text-sm
                           text-gray-900 placeholder-gray-300
                           focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}
              />
              <button type="button" onClick={() => setShowPass((v) => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 transition-colors">
                {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button type="submit" disabled={loading}
            className="w-full h-12 text-white rounded-xl font-bold text-sm mt-2
                       active:scale-[0.98] transition-all duration-150
                       disabled:opacity-60 disabled:cursor-not-allowed
                       flex items-center justify-center gap-2"
            style={{ background: 'linear-gradient(135deg,#1E3A8A,#2563EB)', boxShadow: '0 4px 16px rgba(30,58,138,0.3)' }}>
            {loading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Memproses...</>
            ) : 'Masuk'}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 mt-2">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-gray-400 text-xs">atau</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Guest button */}
          <button
            type="button"
            onClick={() => { loginAsGuest(); navigate('/', { replace: true }); }}
            className="w-full h-12 rounded-xl font-semibold text-sm
                       flex items-center justify-center gap-2
                       bg-white border border-gray-200 text-gray-600
                       hover:bg-gray-50 active:scale-[0.98] transition-all"
          >
            <UserRound className="w-4 h-4 text-gray-400" />
            Masuk sebagai Tamu
          </button>
        </form>

      </div>
    </div>
  );
}
