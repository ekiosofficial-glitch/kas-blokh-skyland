import { Navigate, Outlet, Link, NavLink } from 'react-router-dom'
import { LayoutDashboard, CalendarDays, History, LogOut, Eye } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'
import { ToastProvider } from '../components/Toast'
const tabs = [['/admin', 'Iuran & Kas', LayoutDashboard], ['/admin/agenda', 'Agenda', CalendarDays], ['/admin/riwayat', 'Riwayat', History]]
export default function AdminLayout() {
  const { session, isAdmin, loading } = useAuth()
  if (loading) return <p className="p-6">Memuat…</p>
  if (!session) return <Navigate to="/admin/login" replace />
  if (!isAdmin) return <p className="p-6">Akun ini belum punya akses admin. Ubah role di tabel profiles menjadi admin.</p>
  return (<ToastProvider><div className="mx-auto max-w-3xl p-4 pb-24">
    <div className="mb-3 flex items-center justify-between"><h1 className="text-xl font-extrabold text-brand-dark">Admin Kas Blok H</h1>
      <div className="flex gap-3 text-sm"><Link to="/" className="flex items-center gap-1 text-slate-600"><Eye size={16} />Lihat warga</Link>
        <button onClick={() => supabase.auth.signOut()} className="flex items-center gap-1 text-red-700"><LogOut size={16} />Keluar</button></div></div>
    <nav className="sticky top-0 z-10 -mx-4 mb-4 flex gap-2 bg-[#f4faf5] px-4 py-2">{tabs.map(([to, l, Icon]) => (
      <NavLink key={to} to={to} end className={({ isActive }) => `flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold transition ${isActive ? 'bg-brand text-white shadow' : 'border bg-white text-slate-600 hover:bg-brand-soft'}`}><Icon size={16} />{l}</NavLink>))}</nav>
    <Outlet /></div></ToastProvider>)
}
