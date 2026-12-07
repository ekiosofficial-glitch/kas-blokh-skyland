import { Link } from 'react-router-dom'
import { CalendarDays, Cctv, ChevronRight, Coins, Lightbulb, TrafficCone, Wrench } from 'lucide-react'
import { rp } from '../lib/format'
import { lunasCount } from '../lib/agenda'
const pick = (t = '') => { t = t.toLowerCase(); return t.includes('lampu') ? Lightbulb : t.includes('cctv') ? Cctv : t.includes('palang') || t.includes('pintu') ? TrafficCone : CalendarDays }
export default function AgendaItem({ a, total = 15, detail = false }) {
  const Icon = pick(a.title), paid = lunasCount(a), got = a.agenda_payments.reduce((x, p) => x + Number(p.amount), 0), pct = Math.min(100, Math.round((got / ((Number(a.dues_per_house) * total) || 1)) * 100))
  const butuh = a.agenda_budget_items.map((i) => i.name).join(', ') || '-'
  return (<Link to={`/agenda/${a.id}`} className="block rounded-2xl border border-slate-200 bg-white p-2.5 transition active:scale-[0.99]">
    <div className="flex items-center gap-3">
      <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand"><Icon size={28} /></div>
      <div className="min-w-0 flex-1 border-l border-slate-200 pl-3"><p className="font-bold leading-tight">{a.title}</p>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600"><Coins size={13} /> Iuran: {rp(a.dues_per_house)} / rumah</p>
        <p className="flex items-center gap-1 text-xs text-slate-600"><Wrench size={13} /> Kebutuhan: {butuh}</p></div>
      <ChevronRight size={18} className="text-slate-500" /></div>
    {detail && (<div className="mt-3 space-y-1 border-t pt-2 text-xs">
      <div className="flex justify-between"><span>Status: <b className="capitalize">{a.status}</b></span><span>{paid} dari {total} rumah lunas</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-brand" style={{ width: pct + '%' }} /></div>
      <p>Anggaran {rp(a.agenda_budget_items.reduce((s, i) => s + Number(i.amount), 0))} · Terkumpul {rp(a.agenda_payments.reduce((s, p) => s + Number(p.amount), 0))}</p></div>)}</Link>)
}
