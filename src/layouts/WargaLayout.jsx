import { NavLink, Outlet } from 'react-router-dom'
import { ArrowLeftRight, Bell, CalendarDays, Coins, House } from 'lucide-react'
const tabs = [['/', 'Beranda', House], ['/iuran', 'Iuran', Coins], ['/mutasi', 'Mutasi', ArrowLeftRight], ['/agenda', 'Agenda', CalendarDays]]
export default function WargaLayout() {
  return (<div className="mx-auto min-h-screen max-w-md bg-gradient-to-b from-green-50 via-white to-green-50/60 pb-24 shadow-sm">
    <header className="flex items-center gap-3 px-4 pb-3 pt-4">
      <img src="/logo-rumah.webp" alt="Logo Kas Blok H Skyland" className="h-11 w-auto" />
      <div className="border-l-2 border-brand/30 pl-3"><h1 className="text-lg font-extrabold leading-tight text-brand-dark">KAS BLOK H SKYLAND</h1><p className="text-sm text-slate-500">Dashboard Warga</p></div>
      <span className="relative ml-auto"><Bell size={24} className="text-slate-700" /><i className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-green-500" /></span></header>
    <Outlet />
    <nav className="fixed bottom-0 left-1/2 grid w-full max-w-md -translate-x-1/2 grid-cols-4 gap-1 border-t bg-white p-2">
      {tabs.map(([to, label, Icon]) => (<NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-xs font-semibold ${isActive ? 'bg-brand-soft text-brand-dark' : 'text-slate-600'}`}><Icon size={22} />{label}</NavLink>))}
    </nav></div>)
}
