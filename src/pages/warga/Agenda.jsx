import { getAgendas, getHouses } from '../../services/api'
import { useLoad } from '../../hooks/useLoad'
import { Err } from '../../components/ui'
import AgendaItem from '../../components/AgendaItem'
export default function Agenda() {
  const a = useLoad(getAgendas), h = useLoad(getHouses)
  if (!a.data || !h.data) return <Err msg={a.error || h.error} />
  return (<div className="space-y-3 px-4">{a.data.length === 0 && <p className="text-sm text-slate-500">Belum ada agenda.</p>}
    {a.data.map((x) => <AgendaItem key={x.id} a={x} total={h.data.length} detail />)}</div>)
}
