import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ChevronDown } from 'lucide-react'
import { getExpenses } from '../../services/api'
import { useLoad } from '../../hooks/useLoad'
import { rp, tgl, bulan } from '../../lib/format'
import { Err } from '../../components/ui'
const group = (list, key) => list.reduce((m, t) => { const k = key(t); (m[k] = m[k] || []).push(t); return m }, {})
const total = (l) => l.reduce((s, t) => s + Number(t.amount), 0)
export default function Pengeluaran() {
  const { data, error } = useLoad(getExpenses), [open, setOpen] = useState(undefined)
  if (!data) return <Err msg={error} />
  const months = Object.entries(group(data, (t) => t.trx_date.slice(0, 7))), cur = open === undefined ? months[0]?.[0] : open
  return (<div className="space-y-3 px-4">
    <Link to="/" className="flex items-center gap-1 text-sm font-semibold text-brand-dark"><ArrowLeft size={16} />Beranda</Link>
    <div className="rounded-2xl bg-red-50 p-4"><p className="text-sm">Total pengeluaran kas</p><p className="text-2xl font-extrabold text-red-600">{rp(total(data))}</p><p className="text-xs text-slate-600">Ketuk bulan untuk melihat rincian per tanggal.</p></div>
    {months.length === 0 && <p className="text-sm text-slate-500">Belum ada pengeluaran.</p>}
    {months.map(([ym, list]) => (<div key={ym} className="rounded-2xl border bg-white">
      <button onClick={() => setOpen(cur === ym ? null : ym)} className="flex w-full items-center justify-between p-4 text-left">
        <div><p className="font-extrabold capitalize">{bulan(ym)}</p><p className="text-xs text-slate-500">{list.length} transaksi</p></div>
        <div className="flex items-center gap-2"><span className="font-extrabold text-red-600">{rp(total(list))}</span><ChevronDown size={18} className={`transition ${cur === ym ? 'rotate-180' : ''}`} /></div></button>
      {cur === ym && <div className="border-t px-4 pb-3">{Object.entries(group(list, (t) => t.trx_date)).map(([day, items]) => (<div key={day} className="pt-3">
        <div className="flex justify-between text-xs font-bold text-slate-500"><span>{tgl(day)}</span><span>{rp(total(items))}</span></div>
        {items.map((t) => (<div key={t.id} className="flex justify-between gap-2 border-b border-dashed py-1.5 text-sm"><span>{t.description}{t.note_url && <> · <a className="underline" href={t.note_url} target="_blank">nota</a></>}</span><span className="font-semibold text-red-600">−{rp(t.amount)}</span></div>))}</div>))}</div>}</div>))}</div>)
}
