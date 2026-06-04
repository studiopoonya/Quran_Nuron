import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, BookOpen, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const BG = 'linear-gradient(160deg,#0F172A 0%,#1E3A8A 45%,#1a4fa8 75%,#2456B8 100%)';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate     = useNavigate();

  const [form, setForm] = useState({
    name: '', email: '', password: '', password_confirmation: '',
  });
  const [showPass, setShowPass]       = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');
  const [success, setSuccess]         = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const validate = () => {
    if (!form.name.trim())  return 'Nama lengkap wajib diisi.';
    if (!form.email.trim()) return 'Email wajib diisi.';
    if (form.password.length < 8) return 'Password minimal 8 karakter.';
    if (form.password !== form.password_confirmation) return 'Konfirmasi password tidak cocok.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setLoading(true); setError('');
    try {
      await register(form);
      setSuccess(true);
      setTimeout(() => navigate('/', { replace: true }), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const strength = (() => {
    const p = form.password;
    if (!p) return null;
    if (p.length < 6)  return { label: 'Lemah',      color: '#F87171', pct: 25 };
    if (p.length < 8)  return { label: 'Cukup',      color: '#FBBF24', pct: 50 };
    if (p.length < 12) return { label: 'Kuat',        color: '#34D399', pct: 75 };
    return               { label: 'Sangat Kuat', color: '#059669', pct: 100 };
  })();

  const inputCls = `w-full h-12 px-4 bg-white border border-gray-100 rounded-xl text-sm
                    text-gray-900 placeholder-gray-300
                    focus:outline-none focus:ring-2 focus:ring-primary-500 transition`;

  if (success) return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: BG }}>
      <div className="bg-white rounded-3xl p-10 text-center max-w-sm w-full animate-scale-in"
        style={{ boxShadow: '0 24px 64px rgba(0,0,0,0.2)' }}>
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-gray-900 text-xl font-bold mb-1">Registrasi Berhasil!</h2>
        <p className="text-gray-400 text-sm">Mengarahkan ke beranda...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col" style={{ background: BG }}>
      {/* Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full"
          style={{ background: 'radial-gradient(circle,rgba(96,165,250,0.18) 0%,transparent 70%)', transform: 'translate(20%,-20%)' }} />
        <div className="absolute bottom-0 left-0 w-72 h-72 rounded-full"
          style={{ background: 'radial-gradient(circle,rgba(167,139,250,0.14) 0%,transparent 70%)', transform: 'translate(-25%,25%)' }} />
      </div>

      {/* Header branding */}
      <div className="relative flex flex-col items-center justify-center pt-16 pb-8 px-6">
        <div className="w-[72px] h-[72px] rounded-3xl flex items-center justify-center mb-4"
          style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)' }}>
          <BookOpen className="w-9 h-9 text-white" strokeWidth={1.75} />
        </div>
        <h1 className="text-white text-2xl font-bold">Quran Nuwron</h1>
        <p className="text-blue-300 text-sm mt-1">Buat akun untuk memulai</p>
      </div>

      {/* Form card */}
      <div className="relative flex-1 bg-[#F4F6FC] rounded-t-3xl px-5 pt-8 pb-10">

        <h2 className="text-gray-900 text-2xl font-bold mb-1">Buat Akun</h2>
        <p className="text-gray-400 text-sm mb-6">
          Sudah punya akun?{' '}
          <Link to="/login" className="text-primary-700 font-semibold">Masuk di sini</Link>
        </p>

        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl
                          text-red-700 text-sm animate-fade-in">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Nama */}
          <div>
            <label className="block text-gray-600 text-xs font-semibold uppercase tracking-wider mb-2">
              Nama Lengkap
            </label>
            <input type="text" name="name" value={form.name} onChange={handleChange}
              placeholder="Ahmad Fauzi" autoComplete="name"
              className={inputCls} style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }} />
          </div>

          {/* Email */}
          <div>
            <label className="block text-gray-600 text-xs font-semibold uppercase tracking-wider mb-2">
              Email
            </label>
            <input type="email" name="email" value={form.email} onChange={handleChange}
              placeholder="contoh@email.com" autoComplete="email"
              className={inputCls} style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }} />
          </div>

          {/* Password */}
          <div>
            <label className="block text-gray-600 text-xs font-semibold uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative">
              <input type={showPass ? 'text' : 'password'} name="password"
                value={form.password} onChange={handleChange}
                placeholder="Minimal 8 karakter" autoComplete="new-password"
                className={`${inputCls} pr-12`}
                style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }} />
              <button type="button" onClick={() => setShowPass((v) => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 transition-colors">
                {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {/* Strength bar */}
            {strength && (
              <div className="mt-2">
                <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${strength.pct}%`, background: strength.color }} />
                </div>
                <p className="text-xs mt-1" style={{ color: strength.color }}>
                  Kekuatan: {strength.label}
                </p>
              </div>
            )}
          </div>

          {/* Konfirmasi */}
          <div>
            <label className="block text-gray-600 text-xs font-semibold uppercase tracking-wider mb-2">
              Konfirmasi Password
            </label>
            <div className="relative">
              <input type={showConfirm ? 'text' : 'password'} name="password_confirmation"
                value={form.password_confirmation} onChange={handleChange}
                placeholder="Ulangi password" autoComplete="new-password"
                className={`${inputCls} pr-12`}
                style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }} />
              <button type="button" onClick={() => setShowConfirm((v) => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 transition-colors">
                {showConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {form.password_confirmation && form.password !== form.password_confirmation && (
              <p className="text-red-500 text-xs mt-1">Password tidak cocok</p>
            )}
          </div>

          {/* Submit */}
          <button type="submit" disabled={loading}
            className="w-full h-12 text-white rounded-xl font-bold text-sm mt-2
                       active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed
                       flex items-center justify-center gap-2"
            style={{ background: 'linear-gradient(135deg,#1E3A8A,#2563EB)', boxShadow: '0 4px 16px rgba(30,58,138,0.3)' }}>
            {loading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Mendaftar...</>
            ) : 'Buat Akun'}
          </button>
        </form>
      </div>
    </div>
  );
}
