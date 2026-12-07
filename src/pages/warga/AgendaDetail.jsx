import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check, ShoppingCart } from 'lucide-react'
import { getAgenda, getHouses } from '../../services/api'
import { useLoad } from '../../hooks/useLoad'
import { rp, tgl } from '../../lib/format'
import { houseStatus, lunasCount } from '../../lib/agenda'
import { Badge, Card, Err } from '../../components/ui'
export default function AgendaDetail() {
  const { id } = useParams()
  const a = useLoad(() => getAgenda(id), [id]), h = useLoad(getHouses)
  if (!a.data || !h.data) return <Err msg={a.error || h.error} />
  const g = a.data, paid = new Map(g.agenda_payments.map((p) => [p.house_id, p]))
  const sum = (arr, f) => arr.reduce((x, i) => x + Number(f(i)), 0)
  const rencana = sum(g.agenda_budget_items, (b) => b.amount), terkumpul = sum(g.agenda_payments, (p) => p.amount)
  const terpakai = sum(g.agenda_budget_items.filter((b) => b.bought), (b) => b.actual_amount ?? b.amount), sisa = terkumpul - terpakai
  return (<div className="space-y-3 px-4">
    <Link to="/agenda" className="flex items-center gap-1 text-sm font-semibold text-brand-dark"><ArrowLeft size={16} />Semua agenda</Link>
    <div><h2 className="text-xl font-extrabold text-brand-dark">{g.title}</h2><p className="text-sm capitalize text-slate-600">{g.status} · Iuran {rp(g.dues_per_house)} / rumah</p></div>
    <div className="rounded-2xl bg-brand p-4 text-white"><div className="grid grid-cols-3 gap-2 text-center text-xs"><div>Terkumpul<p className="text-base font-extrabold">{rp(terkumpul)}</p></div><div>Terpakai<p className="text-base font-extrabold">{rp(terpakai)}</p></div><div>Sisa dana<p className="text-base font-extrabold">{rp(sisa)}</p></div></div>
      <p className="mt-2 text-center text-xs text-white/80">{g.transfer_tx ? 'Sisa dana sudah dimasukkan ke kas.' : 'Dana agenda dipisah dari kas. Sisa baru masuk kas setelah agenda selesai.'}</p></div>
    <Card><h3 className="mb-2 font-bold">Rencana pembelian</h3>
      {g.agenda_budget_items.length === 0 && <p className="text-sm text-slate-500">Belum ada rincian.</p>}
      {g.agenda_budget_items.map((b) => (<div key={b.id} className="flex items-center justify-between gap-2 border-t py-2 text-sm">
        <div className="flex items-center gap-2"><span className={`grid h-6 w-6 place-items-center rounded-full ${b.bought ? 'bg-brand text-white' : 'bg-amber-100 text-amber-800'}`}>{b.bought ? <Check size={14} /> : <ShoppingCart size={13} />}</span>
          <div><p className="font-semibold">{b.name}</p><p className="text-xs text-slate-500">{b.bought ? `Sudah dibeli${b.bought_at ? ' · ' + tgl(b.bought_at) : ''}` : 'Rencana, belum dibeli'}</p></div></div>
        <div className="text-right"><p className="font-bold">{rp(b.bought ? b.actual_amount ?? b.amount : b.amount)}</p>{b.bought && Number(b.actual_amount) !== Number(b.amount) && <p className="text-xs text-slate-400">rencana {rp(b.amount)}</p>}</div></div>))}
      <div className="flex justify-between border-t pt-2 text-sm font-bold"><span>Total rencana</span><span>{rp(rencana)}</span></div></Card>
    <Card><div className="mb-2 flex justify-between"><h3 className="font-bold">Pembayaran iuran</h3><span className="text-sm">{lunasCount(g)} dari {h.data.length} rumah lunas</span></div>
      <div className="grid grid-cols-3 gap-1.5">{h.data.map((x) => { const st = houseStatus(g, x.id)
        return (<div key={x.id} className="rounded-xl border border-green-100 bg-green-50/60 px-1 py-2 text-center"><p className="text-xs font-bold">{x.code}</p>
          <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${st.cls}`}>{st.label}</span>
          {st.paid > 0 && <p className="mt-0.5 text-[10px] text-slate-600">{rp(st.paid)}{st.kurang > 0 && ` / ${rp(g.dues_per_house)}`}{st.lebih > 0 && ` (+${rp(st.lebih)})`}</p>}</div>) })}</div></Card></div>)
}
