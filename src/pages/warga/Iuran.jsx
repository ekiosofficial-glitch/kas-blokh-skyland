import { useState } from 'react'
import { ArrowUp, Clock, Users } from 'lucide-react'
import { getDues, getSetting } from '../../services/api'
import { useLoad } from '../../hooks/useLoad'
import { rp, thisPeriod, bulan } from '../../lib/format'
import { Err, StatusGrid, Tile, SectionTitle } from '../../components/ui'
import Hero from '../../components/Hero'
import MonthNav from '../../components/MonthNav'
export default function Iuran() {
  const [period, setPeriod] = useState(thisPeriod().slice(0, 7))
  const { data, error } = useLoad(() => getDues(period + '-01'), [period]), amt = useLoad(() => getSetting('monthly_dues_amount'))
  if (!data || !amt.data) return <Err msg={error} />
  const paid = (x) => x.monthly_dues_payments.length > 0, lunas = data.filter(paid).length
  const terkumpul = data.filter(paid).reduce((s, x) => s + Number(x.amount), 0), belum = data.filter((x) => !paid(x)).reduce((s, x) => s + Number(x.amount), 0)
  const pct = data.length ? Math.round((lunas / data.length) * 100) : 0
  return (<div className="space-y-3 px-4">
    <MonthNav value={period} onChange={setPeriod} />
    <Hero icon="/icon-kalender.webp" title={`Rumah lunas · ${bulan(period)}`} value={`${lunas} dari ${data.length}`} lines={[`Iuran ${rp(amt.data)} / rumah`]} />
    <div className="grid grid-cols-2 gap-3"><Tile icon={ArrowUp} tone="green" label="Terkumpul" value={rp(terkumpul)} /><Tile icon={Clock} tone="amber" label="Belum masuk" value={rp(belum)} /></div>
    <div className="rounded-2xl border border-green-100 bg-white p-3 shadow-sm"><div className="mb-1 flex justify-between text-xs font-semibold"><span>Progres iuran bulan ini</span><span>{pct}%</span></div>
      <div className="h-3 overflow-hidden rounded-full bg-green-100"><div className="h-full rounded-full bg-gradient-to-r from-brand to-lime-400" style={{ width: pct + '%' }} /></div></div>
    <SectionTitle icon={Users}>Status Iuran Warga</SectionTitle>
    {data.length ? <StatusGrid dues={data} /> : <p className="text-sm text-slate-500">Belum ada data tagihan untuk bulan ini.</p>}</div>)
}
