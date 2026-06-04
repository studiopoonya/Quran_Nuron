import { useState, useEffect, useCallback } from 'react';
import {
  Users, UserCheck, ShieldCheck, TrendingUp,
  Plus, X, Loader2, Trash2, LogOut,
  BookOpen, RefreshCw, Eye, EyeOff,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getAdminStats, createUser, deleteUser } from '@/api/adminApi';
import { cn } from '@/utils/cn';

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color, loading }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
      <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0', color)}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-gray-400 text-xs font-medium">{label}</p>
        {loading ? (
          <div className="h-7 w-16 bg-gray-100 rounded animate-pulse mt-1" />
        ) : (
          <p className="text-gray-900 text-2xl font-bold leading-tight">{value ?? '--'}</p>
        )}
      </div>
    </div>
  );
}

// ── Modal Tambah User ─────────────────────────────────────────────────────────
function AddUserModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'user',
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      setError('Semua field wajib diisi.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password minimal 8 karakter.');
      return;
    }

    setLoading(true);
    try {
      const res = await createUser(form);
      onSuccess(res.message, res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
         onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md animate-slide-up">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div>
            <h3 className="text-gray-900 font-bold text-lg">Tambah User Baru</h3>
            <p className="text-gray-400 text-xs mt-0.5">Buat akun pengguna secara manual</p>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center
                       hover:bg-gray-200 transition-colors text-gray-500">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1.5">Nama Lengkap</label>
            <input name="name" value={form.name} onChange={handleChange} type="text"
              placeholder="Nama pengguna"
              className="w-full h-10 px-4 border border-gray-200 rounded-xl text-sm bg-gray-50
                         focus:outline-none focus:ring-2 focus:ring-primary-500 transition" />
          </div>

          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1.5">Email</label>
            <input name="email" value={form.email} onChange={handleChange} type="email"
              placeholder="email@contoh.com"
              className="w-full h-10 px-4 border border-gray-200 rounded-xl text-sm bg-gray-50
                         focus:outline-none focus:ring-2 focus:ring-primary-500 transition" />
          </div>

          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1.5">Password</label>
            <div className="relative">
              <input name="password" value={form.password} onChange={handleChange}
                type={showPass ? 'text' : 'password'} placeholder="Minimal 8 karakter"
                className="w-full h-10 px-4 pr-10 border border-gray-200 rounded-xl text-sm bg-gray-50
                           focus:outline-none focus:ring-2 focus:ring-primary-500 transition" />
              <button type="button" onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1.5">Role</label>
            <select name="role" value={form.role} onChange={handleChange}
              className="w-full h-10 px-4 border border-gray-200 rounded-xl text-sm bg-gray-50
                         focus:outline-none focus:ring-2 focus:ring-primary-500 transition appearance-none cursor-pointer">
              <option value="user">👤 User</option>
              <option value="admin">👑 Admin</option>
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 h-10 border border-gray-200 rounded-xl text-sm text-gray-600
                         hover:bg-gray-50 transition-colors font-medium">
              Batal
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 h-10 bg-primary-900 text-white rounded-xl text-sm font-semibold
                         hover:bg-primary-700 transition-colors disabled:opacity-60
                         flex items-center justify-center gap-2">
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...</> : 'Simpan User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const { user, logout } = useAuth();

  const [stats, setStats]             = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError]   = useState('');
  const [showModal, setShowModal]     = useState(false);
  const [toast, setToast]             = useState(null);
  const [deletingId, setDeletingId]   = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    setStatsError('');
    try {
      const data = await getAdminStats();
      setStats(data);
    } catch (err) {
      setStatsError(err.message);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);

  const handleUserCreated = (message, newUser) => {
    setShowModal(false);
    showToast(message);
    // Tambahkan user baru ke latest_users dan update stats
    setStats((prev) => prev ? {
      ...prev,
      total_users: prev.total_users + 1,
      total_regular_users: newUser.role === 'user' ? prev.total_regular_users + 1 : prev.total_regular_users,
      total_admins: newUser.role === 'admin' ? prev.total_admins + 1 : prev.total_admins,
      latest_users: [newUser, ...(prev.latest_users || []).slice(0, 7)],
    } : prev);
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Hapus user "${userName}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    setDeletingId(userId);
    try {
      await deleteUser(userId);
      showToast(`User "${userName}" berhasil dihapus.`);
      setStats((prev) => prev ? {
        ...prev,
        total_users: prev.total_users - 1,
        total_regular_users: prev.total_regular_users - 1,
        latest_users: prev.latest_users.filter((u) => u.id !== userId),
      } : prev);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Toast notification ── */}
      {toast && (
        <div className={cn(
          'fixed top-4 right-4 z-[60] px-5 py-3 rounded-2xl shadow-lg text-white text-sm',
          'font-medium animate-slide-up max-w-xs',
          toast.type === 'error' ? 'bg-red-500' : 'bg-green-600'
        )}>
          {toast.message}
        </div>
      )}

      {/* ── Modal ── */}
      {showModal && (
        <AddUserModal
          onClose={() => setShowModal(false)}
          onSuccess={handleUserCreated}
        />
      )}

      {/* ── Sidebar (desktop) ── */}
      <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-60 bg-primary-900
                        flex-col p-6 z-40">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-tight">Quran Nuwron</p>
            <p className="text-primary-200 text-xs">Admin Panel</p>
          </div>
        </div>

        <nav className="flex-1">
          <p className="text-primary-400 text-xs font-semibold uppercase tracking-widest mb-3">
            Menu
          </p>
          <div className="space-y-1">
            {[
              { icon: TrendingUp, label: 'Dashboard', active: true },
              { icon: Users, label: 'Manajemen User' },
              { icon: BookOpen, label: 'Al-Quran' },
            ].map(({ icon: Icon, label, active }) => (
              <button key={label}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm',
                  'transition-colors text-left',
                  active
                    ? 'bg-white/15 text-white font-medium'
                    : 'text-primary-200 hover:bg-white/10 hover:text-white'
                )}>
                <Icon className="w-4 h-4 flex-shrink-0" />
                {label}
              </button>
            ))}
          </div>
        </nav>

        <div className="border-t border-white/10 pt-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">
                {user?.name?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-semibold truncate">{user?.name}</p>
              <p className="text-primary-300 text-xs truncate">{user?.email}</p>
            </div>
          </div>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-primary-200
                       hover:bg-white/10 hover:text-white transition-colors text-sm">
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <div className="md:ml-60">

        {/* Mobile header */}
        <header className="md:hidden bg-primary-900 px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-sm">Admin Panel</p>
              <p className="text-primary-200 text-xs">Quran Nuwron</p>
            </div>
          </div>
          <button onClick={handleLogout}
            className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center text-white">
            <LogOut className="w-4 h-4" />
          </button>
        </header>

        <div className="p-4 md:p-8">

          {/* Page header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-gray-900 text-xl font-bold">Dashboard</h1>
              <p className="text-gray-400 text-sm mt-0.5">
                Selamat datang kembali, <span className="font-medium text-gray-600">{user?.name}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={loadStats}
                className="w-9 h-9 bg-white rounded-xl shadow-sm border border-gray-100 flex items-center
                           justify-center text-gray-400 hover:text-primary-600 hover:border-primary-200 transition-all">
                <RefreshCw className={cn('w-4 h-4', statsLoading && 'animate-spin')} />
              </button>
              <button onClick={() => setShowModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-primary-900 text-white rounded-xl
                           text-sm font-semibold hover:bg-primary-700 active:scale-95 transition-all shadow-sm">
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Tambah User</span>
              </button>
            </div>
          </div>

          {/* Error state */}
          {statsError && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm">
              {statsError}
            </div>
          )}

          {/* Stats cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
            <StatCard icon={Users}       label="Total Pengguna"     value={stats?.total_users}         color="bg-primary-900"   loading={statsLoading} />
            <StatCard icon={UserCheck}   label="User Aktif"         value={stats?.total_regular_users} color="bg-blue-500"      loading={statsLoading} />
            <StatCard icon={ShieldCheck} label="Admin"              value={stats?.total_admins}        color="bg-purple-600"    loading={statsLoading} />
            <StatCard icon={TrendingUp}  label="Baru Bulan Ini"    value={stats?.new_this_month}      color="bg-emerald-600"   loading={statsLoading} />
          </div>

          {/* Latest users table */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div>
                <h2 className="text-gray-900 font-semibold text-sm">Pengguna Terbaru</h2>
                <p className="text-gray-400 text-xs mt-0.5">8 pengguna yang baru bergabung</p>
              </div>
              <button onClick={() => setShowModal(true)}
                className="flex items-center gap-1.5 text-primary-700 text-xs font-semibold
                           hover:text-primary-900 transition-colors">
                <Plus className="w-3.5 h-3.5" />
                Tambah
              </button>
            </div>

            {statsLoading ? (
              <div className="p-5 space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 animate-pulse">
                    <div className="w-9 h-9 rounded-full bg-gray-100 flex-shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3.5 bg-gray-100 rounded w-32" />
                      <div className="h-3 bg-gray-100 rounded w-48" />
                    </div>
                    <div className="h-5 bg-gray-100 rounded-full w-14" />
                  </div>
                ))}
              </div>
            ) : (stats?.latest_users?.length ?? 0) === 0 ? (
              <div className="py-16 text-center text-gray-400 text-sm">
                Belum ada pengguna terdaftar.
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {stats.latest_users.map((u) => (
                  <div key={u.id} className="flex items-center gap-3 px-5 py-3.5
                                             hover:bg-gray-50 transition-colors group">
                    {/* Avatar */}
                    <div className={cn(
                      'w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold',
                      u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-primary-100 text-primary-800'
                    )}>
                      {u.name.charAt(0).toUpperCase()}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-900 text-sm font-medium leading-tight truncate">
                        {u.name}
                      </p>
                      <p className="text-gray-400 text-xs truncate">{u.email}</p>
                    </div>

                    {/* Role badge */}
                    <span className={cn(
                      'px-2.5 py-0.5 rounded-full text-xs font-semibold flex-shrink-0',
                      u.role === 'admin'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-primary-100 text-primary-700'
                    )}>
                      {u.role === 'admin' ? '👑 Admin' : 'User'}
                    </span>

                    {/* Tanggal */}
                    <p className="text-gray-300 text-xs hidden sm:block flex-shrink-0">
                      {new Date(u.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric', month: 'short', year: 'numeric'
                      })}
                    </p>

                    {/* Delete button */}
                    {u.role !== 'admin' && (
                      <button
                        onClick={() => handleDeleteUser(u.id, u.name)}
                        disabled={deletingId === u.id}
                        className="w-7 h-7 rounded-lg flex items-center justify-center
                                   text-gray-300 hover:text-red-500 hover:bg-red-50
                                   opacity-0 group-hover:opacity-100 transition-all
                                   disabled:opacity-50 flex-shrink-0"
                        aria-label={`Hapus ${u.name}`}
                      >
                        {deletingId === u.id
                          ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          : <Trash2 className="w-3.5 h-3.5" />
                        }
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
