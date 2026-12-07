import { useState } from 'react'
import { ArrowDown, ArrowUp, Heart } from 'lucide-react'
import { getTransactions, getSummary } from '../../services/api'
import { useLoad } from '../../hooks/useLoad'
import { rp, tgl, thisPeriod, bulan } from '../../lib/format'
import { Err, Ringkasan } from '../../components/ui'
export default function Mutasi() {
  const [ym, setYm] = useState(thisPeriod().slice(0, 7))
  const { data, error } = useLoad(() => getTransactions(ym), [ym]), sm = useLoad(getSummary)
  if (!data || !sm.data) return <Err msg={error || sm.error} />
  const tot = (f) => data.filter(f).reduce((s, t) => s + Number(t.amount), 0)
  return (<div className="space-y-2 px-4">
    <div className="flex items-end gap-2"><label className="text-sm font-semibold">Bulan<br /><input type="month" className="mt-1 rounded-lg border p-2" value={ym} onChange={(e) => setYm(e.target.value)} /></label>
      {ym && <button onClick={() => setYm('')} className="mb-1 text-sm underline">Semua</button>}</div>
    <Ringkasan tx={data} title={ym ? `Ringkasan ${bulan(ym)}` : 'Ringkasan semua mutasi'} />
    {!ym && sm.data.awal > 0 && <div className="flex items-center justify-between rounded-2xl border border-dashed border-green-300 bg-green-50 p-3"><p className="font-semibold">{sm.data.label}</p><p className="font-extrabold text-brand">{rp(sm.data.awal)}</p></div>}
    {data.length === 0 && <p className="text-sm text-slate-500">Belum ada mutasi{ym && ` di ${bulan(ym)}`}.</p>}
    {data.map((t) => { const masuk = t.type === 'in', infaq = t.category === 'infaq'
      return (<div key={t.id} className="flex items-center gap-3 rounded-2xl border bg-white p-3">
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-white ${infaq ? 'bg-pink-500' : masuk ? 'bg-brand' : 'bg-red-500'}`}>{infaq ? <Heart size={20} /> : masuk ? <ArrowUp size={20} /> : <ArrowDown size={20} />}</span>
        <div className="min-w-0 flex-1"><p className="truncate font-semibold">{t.description}</p><p className="text-xs text-slate-500">{tgl(t.trx_date)}{t.note_url && <> · <a className="underline" href={t.note_url} target="_blank">Lihat nota</a></>}</p></div>
        <p className={`font-extrabold ${masuk ? 'text-brand' : 'text-red-600'}`}>{masuk ? '+' : '−'}{rp(t.amount)}</p></div>) })}</div>)
}
