import { ArrowDown, ArrowUp, CalendarDays, Info, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getSummary, getDues, getSetting, getHouses, getAgendas } from '../../services/api'
import { useLoad } from '../../hooks/useLoad'
import { rp, tglPanjang } from '../../lib/format'
import { Err, StatusGrid } from '../../components/ui'
import AgendaItem from '../../components/AgendaItem'
export default function Beranda() {
  const s = useLoad(getSummary), d = useLoad(() => getDues()), amt = useLoad(() => getSetting('monthly_dues_amount')), h = useLoad(getHouses), ag = useLoad(getAgendas)
  if (!s.data || !d.data || !amt.data || !h.data || !ag.data) return <Err msg={s.error || d.error || amt.error || h.error || ag.error} />
  return (<div className="space-y-3 px-4">
    <div className="relative flex items-center gap-4 overflow-hidden rounded-3xl bg-gradient-to-r from-[#0a8f48] via-[#12a559] to-[#1fb862] p-4 text-white shadow-lg shadow-green-900/20">
      <svg aria-hidden="true" viewBox="0 0 200 110" className="pointer-events-none absolute bottom-0 right-0 h-full w-auto">
        <defs><linearGradient id="gel" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#2fae4e" /><stop offset="1" stopColor="#7ddc4a" /></linearGradient></defs>
        <path d="M200 20 C150 40 120 80 70 110 L200 110 Z" fill="url(#gel)" opacity=".55" /><path d="M200 55 C170 62 150 90 125 110 L200 110 Z" fill="#8be04e" opacity=".8" /></svg>
      <img src="/icon-rp.webp" alt="" className="relative h-20 w-20 shrink-0 drop-shadow-md" />
      <div className="relative border-l border-white/50 pl-4"><p className="text-sm font-semibold">Saldo Kas Saat Ini</p>
        <p className="text-[2rem] font-extrabold leading-tight tracking-tight">{rp(s.data.saldo)}</p>
        {s.data.awal > 0 && <p className="text-xs text-white/90">Termasuk {s.data.label}: {rp(s.data.awal)}</p>}
        <p className="text-xs text-white/90">Pembaruan: {tglPanjang()}</p></div></div>
    <div className="grid grid-cols-2 gap-3">
      <div className="flex items-center gap-2 rounded-2xl bg-green-50 p-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-brand text-white"><ArrowUp size={22} /></span><div><p className="text-xs">Pemasukan</p><p className="font-extrabold text-brand-dark">{rp(s.data.masuk)}</p></div></div>
      <Link to="/pengeluaran" className="flex items-center gap-2 rounded-2xl bg-red-50 p-3 transition active:scale-95"><span className="grid h-10 w-10 place-items-center rounded-full bg-red-500 text-white"><ArrowDown size={22} /></span><div><p className="text-xs">Pengeluaran</p><p className="font-extrabold">{rp(s.data.keluar)}</p><p className="text-[10px] text-red-600">Ketuk untuk rincian ›</p></div></Link></div>
    <div className="relative flex items-center gap-4 overflow-hidden rounded-3xl border border-emerald-500/50 bg-gradient-to-r from-white via-emerald-50/40 to-emerald-100/60 p-4 shadow-md shadow-green-900/10">
      <img src="/bg-rumah.webp" alt="" aria-hidden="true" className="pointer-events-none absolute -bottom-px -right-px w-32 sm:w-40" />
      <img src="/icon-kalender.webp" alt="" className="relative h-16 w-16 shrink-0 drop-shadow" />
      <div className="relative border-l-2 border-brand pl-4"><p className="text-lg font-extrabold leading-tight text-brand-dark">Iuran Kas Bulanan</p>
        <p className="text-2xl font-extrabold leading-tight">{rp(amt.data)} <span className="text-base font-medium text-slate-600">/ bulan</span></p>
        <p className="text-sm text-slate-600">Total unit iuran: {h.data.length} rumah</p></div></div>
    <p className="flex items-center gap-2 rounded-xl bg-brand-soft px-3 py-2 text-sm"><Info size={18} className="shrink-0 text-brand-dark" />H1–H17, H8–H9 digabung, H11 tidak diikutkan</p>
    <h2 className="flex items-center gap-2 pt-1 text-lg font-extrabold text-brand-dark"><Users size={22} />Status Iuran Warga</h2>
    {d.data.length ? <StatusGrid dues={d.data} /> : <p className="text-sm text-slate-500">Tagihan bulan ini belum dibuat admin.</p>}
    <h2 className="flex items-center gap-2 pt-1 text-lg font-extrabold text-brand-dark"><CalendarDays size={22} />Agenda & Kebutuhan</h2>
    {ag.data.filter((a) => a.status !== 'selesai').map((a) => <AgendaItem key={a.id} a={a} total={h.data.length} />)}
    {!ag.data.length && <p className="text-sm text-slate-500">Belum ada agenda.</p>}
  </div>)
}
