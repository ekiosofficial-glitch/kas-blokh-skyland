import { getAgendas, getHouses } from '../../services/api'
import { useLoad } from '../../hooks/useLoad'
import { rp } from '../../lib/format'
import { Err } from '../../components/ui'
import Hero from '../../components/Hero'
import AgendaItem from '../../components/AgendaItem'
export default function Agenda() {
  const a = useLoad(getAgendas), h = useLoad(getHouses)
  if (!a.data || !h.data) return <Err msg={a.error || h.error} />
  const n = (s) => a.data.filter((x) => x.status === s).length, total = a.data.reduce((s, x) => s + x.agenda_payments.reduce((y, p) => y + Number(p.amount), 0), 0)
  return (<div className="space-y-3 px-4">
    <Hero icon="/icon-kalender.webp" title="Agenda & Kebutuhan" value={`${a.data.length} agenda`} lines={[`${n('berjalan')} berjalan · ${n('rencana')} rencana · ${n('selesai')} selesai`, `Dana terkumpul ${rp(total)}`]} />
    {a.data.length === 0 && <p className="text-sm text-slate-500">Belum ada agenda.</p>}
    {a.data.map((x) => <AgendaItem key={x.id} a={x} total={h.data.length} detail />)}</div>)
}
