import { useState } from 'react'
import { getDues, getSetting } from '../../services/api'
import { useLoad } from '../../hooks/useLoad'
import { rp, thisPeriod, bulan } from '../../lib/format'
import { Err, StatusGrid } from '../../components/ui'
export default function Iuran() {
  const [period, setPeriod] = useState(thisPeriod().slice(0, 7))
  const { data, error } = useLoad(() => getDues(period + '-01'), [period]), amt = useLoad(() => getSetting('monthly_dues_amount'))
  if (!data || !amt.data) return <Err msg={error} />
  const lunas = data.filter((x) => x.monthly_dues_payments.length).length
  return (<div className="space-y-3 px-4">
    <label className="block text-sm font-semibold">Pilih bulan<br /><input type="month" className="mt-1 rounded-lg border p-2" value={period} onChange={(e) => e.target.value && setPeriod(e.target.value)} /></label>
    <div className="rounded-2xl bg-brand p-4 text-white"><p className="text-sm">Iuran {bulan(period)}</p><p className="text-2xl font-extrabold">{lunas} dari {data.length} rumah lunas</p>
      <p className="text-sm text-white/80">Terkumpul {rp(data.reduce((s, x) => s + (x.monthly_dues_payments.length ? Number(x.amount) : 0), 0))} · Belum masuk {rp(data.reduce((s, x) => s + (x.monthly_dues_payments.length ? 0 : Number(x.amount)), 0))}</p></div>
    {data.length ? <StatusGrid dues={data} /> : <p className="text-sm text-slate-500">Belum ada data untuk bulan ini.</p>}</div>)
}
