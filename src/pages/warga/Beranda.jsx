import { ArrowDown, ArrowUp, CalendarDays, Info, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getSummary, getDues, getSetting, getHouses, getAgendas } from '../../services/api'
import { useLoad } from '../../hooks/useLoad'
import { rp, tgl } from '../../lib/format'
import { Err, StatusGrid } from '../../components/ui'
import AgendaItem from '../../components/AgendaItem'
export default function Beranda() {
  const s = useLoad(getSummary), d = useLoad(() => getDues()), amt = useLoad(() => getSetting('monthly_dues_amount')), h = useLoad(getHouses), ag = useLoad(getAgendas)
  if (!s.data || !d.data || !amt.data || !h.data || !ag.data) return <Err msg={s.error || d.error || amt.error || h.error || ag.error} />
  return (<div className="space-y-3 px-4">
    <div className="relative flex items-center gap-4 overflow-hidden rounded-2xl bg-gradient-to-br from-brand to-brand-dark p-4 text-white">
      <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-white text-lg font-extrabold text-brand">Rp</div>
      <div className="border-l border-white/40 pl-4"><p className="text-sm">Saldo Kas Sekarang</p><p className="text-3xl font-extrabold">{rp(s.data.saldo)}</p>{s.data.awal > 0 && <p className="text-xs text-white/90">Termasuk {s.data.label}: {rp(s.data.awal)}</p>}
      <p className="text-xs text-white/80">Update: {tgl(new Date())}</p></div>
      <span className="absolute -bottom-10 -right-8 h-24 w-32 rounded-full bg-green-400/40" /></div>
    <div className="grid grid-cols-2 gap-3">
      <div className="flex items-center gap-2 rounded-2xl bg-green-50 p-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-brand text-white"><ArrowUp size={22} /></span><div><p className="text-xs">Pemasukan</p><p className="font-extrabold text-brand-dark">{rp(s.data.masuk)}</p></div></div>
      <Link to="/pengeluaran" className="flex items-center gap-2 rounded-2xl bg-red-50 p-3 transition active:scale-95"><span className="grid h-10 w-10 place-items-center rounded-full bg-red-500 text-white"><ArrowDown size={22} /></span><div><p className="text-xs">Pengeluaran</p><p className="font-extrabold">{rp(s.data.keluar)}</p><p className="text-[10px] text-red-600">Ketuk untuk rincian ›</p></div></Link></div>
    <div className="flex items-center gap-4 rounded-2xl border border-green-200 bg-green-50/50 p-3">
      <CalendarDays size={44} strokeWidth={1.5} className="text-brand-dark" />
      <div className="border-l border-slate-300 pl-4"><p className="font-bold text-brand-dark">Iuran Kas Bulanan</p><p className="text-xl font-extrabold">{rp(amt.data)} / bulan</p><p className="text-sm">Total unit iuran: {h.data.length} rumah</p></div></div>
    <p className="flex items-center gap-2 rounded-xl bg-brand-soft px-3 py-2 text-sm"><Info size={18} className="shrink-0 text-brand-dark" />H1–H17, H8–H9 digabung, H11 tidak diikutkan</p>
    <h2 className="flex items-center gap-2 pt-1 text-lg font-extrabold text-brand-dark"><Users size={22} />Status Iuran Warga</h2>
    {d.data.length ? <StatusGrid dues={d.data} /> : <p className="text-sm text-slate-500">Tagihan bulan ini belum dibuat admin.</p>}
    <h2 className="flex items-center gap-2 pt-1 text-lg font-extrabold text-brand-dark"><CalendarDays size={22} />Agenda & Kebutuhan</h2>
    {ag.data.filter((a) => a.status !== 'selesai').map((a) => <AgendaItem key={a.id} a={a} total={h.data.length} />)}
    {!ag.data.length && <p className="text-sm text-slate-500">Belum ada agenda.</p>}
  </div>)
}
