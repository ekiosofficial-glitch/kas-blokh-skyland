import { ArrowDown, Coins, Heart, PiggyBank, ArrowUp } from 'lucide-react'
export const Badge = ({ ok }) => (
  <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${ok ? 'bg-brand text-white' : 'bg-amber-300 text-amber-950'}`}>{ok ? 'Lunas' : 'Belum'}</span>)
export const Card = ({ className = '', children }) => <div className={`rounded-2xl border border-slate-200 bg-white p-4 ${className}`}>{children}</div>
export const Err = ({ msg }) => msg ? <p className="p-4 text-sm text-red-700">Gagal memuat data: {msg}</p> : <p className="p-4 text-sm text-slate-500">Memuat…</p>
export const StatusGrid = ({ dues }) => (
  <div className="grid grid-cols-5 gap-1.5 rounded-3xl border border-green-100 bg-white p-2.5 shadow-sm">{dues.map((x) => (
    <div key={x.id} className="rounded-xl border border-green-100 bg-green-50/70 px-1 py-2 text-center"><p className="mb-1 text-xs font-bold">{x.houses.code}</p><Badge ok={x.monthly_dues_payments.length > 0} /></div>))}</div>)

const tones = { green: ['bg-green-50 border-green-200', 'bg-brand'], pink: ['bg-pink-50 border-pink-200', 'bg-pink-500'], red: ['bg-red-50 border-red-200', 'bg-red-500'], amber: ['bg-amber-50 border-amber-200', 'bg-amber-500'], teal: ['bg-teal-50 border-teal-200', 'bg-teal-600'] }
export const Tile = ({ icon: Icon, label, value, tone = 'green' }) => { const [box, dot] = tones[tone]
  return (<div className={`flex items-center gap-2.5 rounded-2xl border p-3 shadow-sm ${box}`}><span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-white ${dot}`}><Icon size={20} /></span>
    <div className="min-w-0"><p className="text-xs text-slate-600">{label}</p><p className="truncate font-extrabold">{value}</p></div></div>) }
export const SectionTitle = ({ icon: Icon, children }) => (
  <h2 className="flex items-center gap-2 pt-1 text-lg font-extrabold text-brand-dark"><span className="grid h-8 w-8 place-items-center rounded-full bg-brand-soft text-brand"><Icon size={18} /></span>{children}</h2>)

export const summarize = (tx) => {
  const sum = (f) => tx.filter(f).reduce((a, t) => a + Number(t.amount), 0)
  const iuran = sum((t) => t.type === 'in' && t.category === 'iuran'), infaq = sum((t) => t.category === 'infaq'), sisaAg = sum((t) => t.category === 'agenda')
  const lain = sum((t) => t.type === 'in' && t.category === 'umum'), keluar = sum((t) => t.type === 'out'), masuk = iuran + infaq + sisaAg + lain
  return { iuran, infaq, sisaAg, lain, keluar, masuk, sisa: masuk - keluar }
}
export function Ringkasan({ tx, title }) {
  const r = summarize(tx), rp = (n) => 'Rp ' + Number(n).toLocaleString('id-ID')
  const Row = ({ icon: Icon, dot, l, v, cls = '' }) => (<div className="flex items-center gap-3 py-1.5"><span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-white ${dot}`}><Icon size={16} /></span><span className="flex-1">{l}</span><span className={`font-bold ${cls}`}>{v}</span></div>)
  return (<div className="rounded-3xl border border-green-100 bg-white p-4 text-sm shadow-sm"><p className="mb-1 text-base font-extrabold text-brand-dark">{title}</p>
    <Row icon={Coins} dot="bg-brand" l="Total iuran" v={rp(r.iuran)} /><Row icon={Heart} dot="bg-pink-500" l="+ Infaq / amal" v={rp(r.infaq)} cls="text-pink-600" />
    {r.sisaAg > 0 && <Row icon={PiggyBank} dot="bg-teal-600" l="+ Sisa dana agenda" v={rp(r.sisaAg)} />}{r.lain > 0 && <Row icon={ArrowUp} dot="bg-brand" l="+ Pemasukan lain" v={rp(r.lain)} />}
    <Row icon={ArrowDown} dot="bg-red-500" l="− Pengeluaran" v={rp(r.keluar)} cls="text-red-600" />
    <div className="mt-2 flex items-center justify-between rounded-xl bg-brand-soft p-3 text-base font-extrabold text-brand-dark"><span>Sisa bulan ini (final)</span><span>{rp(r.sisa)}</span></div></div>)
}
