import { useState } from 'react'
import { ArrowDown, ArrowLeftRight, ArrowUp, Heart, PiggyBank } from 'lucide-react'
import { getTransactions, getSummary } from '../../services/api'
import { useLoad } from '../../hooks/useLoad'
import { rp, tgl, thisPeriod, bulan } from '../../lib/format'
import { Err, Ringkasan, SectionTitle, summarize } from '../../components/ui'
import Hero from '../../components/Hero'
import MonthNav from '../../components/MonthNav'
export default function Mutasi() {
  const [ym, setYm] = useState(thisPeriod().slice(0, 7))
  const { data, error } = useLoad(() => getTransactions(ym), [ym]), sm = useLoad(getSummary)
  if (!data || !sm.data) return <Err msg={error || sm.error} />
  const r = summarize(data)
  return (<div className="space-y-3 px-4">
    <MonthNav value={ym} onChange={setYm} />
    <button onClick={() => setYm(ym ? '' : thisPeriod().slice(0, 7))} className="text-sm font-semibold text-brand-dark underline">{ym ? 'Tampilkan semua bulan' : 'Kembali ke bulan ini'}</button>
    <Hero icon="/icon-rp.webp" title={ym ? `Sisa ${bulan(ym)} (final)` : 'Sisa semua mutasi'} value={rp(r.sisa)} lines={[`Pemasukan ${rp(r.masuk)}`, `Pengeluaran ${rp(r.keluar)}`]} />
    <Ringkasan tx={data} title={ym ? `Ringkasan ${bulan(ym)}` : 'Ringkasan semua mutasi'} />
    <SectionTitle icon={ArrowLeftRight}>Daftar mutasi</SectionTitle>
    {!ym && sm.data.awal > 0 && <div className="flex items-center gap-3 rounded-2xl border border-teal-200 bg-teal-50 p-3 shadow-sm"><span className="grid h-11 w-11 place-items-center rounded-full bg-teal-600 text-white"><PiggyBank size={22} /></span>
      <p className="flex-1 font-semibold">{sm.data.label}</p><p className="font-extrabold text-teal-700">{rp(sm.data.awal)}</p></div>}
    {data.length === 0 && <p className="text-sm text-slate-500">Belum ada mutasi{ym && ` di ${bulan(ym)}`}.</p>}
    {data.map((t) => { const masuk = t.type === 'in', infaq = t.category === 'infaq'
      return (<div key={t.id} className={`flex items-center gap-3 rounded-2xl border p-3 shadow-sm ${infaq ? 'border-pink-200 bg-pink-50/60' : 'border-green-100 bg-white'}`}>
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-white ${infaq ? 'bg-pink-500' : masuk ? 'bg-brand' : 'bg-red-500'}`}>{infaq ? <Heart size={22} /> : masuk ? <ArrowUp size={22} /> : <ArrowDown size={22} />}</span>
        <div className="min-w-0 flex-1"><p className="truncate font-semibold">{t.description}</p><p className="text-xs text-slate-500">{tgl(t.trx_date)}{t.note_url && <> · <a className="underline" href={t.note_url} target="_blank">Lihat nota</a></>}</p></div>
        <p className={`font-extrabold ${masuk ? 'text-brand' : 'text-red-600'}`}>{masuk ? '+' : '−'}{rp(t.amount)}</p></div>) })}</div>)
}
