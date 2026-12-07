import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check, ClipboardList, ShoppingCart, ShoppingBag, Wallet, Users, Info } from 'lucide-react'
import { getAgenda, getHouses } from '../../services/api'
import { useLoad } from '../../hooks/useLoad'
import { rp, tgl } from '../../lib/format'
import { Err, Tile, SectionTitle } from '../../components/ui'
import Hero from '../../components/Hero'
import { pick } from '../../components/AgendaItem'
import { houseStatus, lunasCount } from '../../lib/agenda'
export default function AgendaDetail() {
  const { id } = useParams()
  const a = useLoad(() => getAgenda(id), [id]), h = useLoad(getHouses)
  if (!a.data || !h.data) return <Err msg={a.error || h.error} />
  const g = a.data, sum = (arr, f) => arr.reduce((x, i) => x + Number(f(i)), 0)
  const rencana = sum(g.agenda_budget_items, (b) => b.amount), terkumpul = sum(g.agenda_payments, (p) => p.amount)
  const terpakai = sum(g.agenda_budget_items.filter((b) => b.bought), (b) => b.actual_amount ?? b.amount), sisa = terkumpul - terpakai
  return (<div className="space-y-3 px-4">
    <Link to="/agenda" className="inline-flex items-center gap-1 rounded-full border border-green-100 bg-white px-3 py-1.5 text-sm font-semibold text-brand-dark shadow-sm"><ArrowLeft size={16} />Semua agenda</Link>
    <Hero icon={pick(g.title)} title={g.title} value={rp(terkumpul)} lines={[`Dana terkumpul · iuran ${rp(g.dues_per_house)} / rumah`, `Status: ${g.status}`]} />
    <div className="grid grid-cols-2 gap-3"><Tile icon={ShoppingBag} tone="amber" label="Terpakai" value={rp(terpakai)} /><Tile icon={Wallet} tone="teal" label="Sisa dana" value={rp(sisa)} /></div>
    <p className="flex items-center gap-2 rounded-xl bg-brand-soft px-3 py-2 text-xs"><Info size={16} className="shrink-0 text-brand-dark" />{g.transfer_tx ? 'Sisa dana sudah dimasukkan ke kas.' : 'Dana agenda dipisah dari kas. Sisa baru masuk kas setelah agenda selesai.'}</p>
    <SectionTitle icon={ClipboardList}>Rencana pembelian</SectionTitle>
    <div className="rounded-3xl border border-green-100 bg-white p-3 shadow-sm">
      {g.agenda_budget_items.length === 0 && <p className="text-sm text-slate-500">Belum ada rincian.</p>}
      {g.agenda_budget_items.map((b) => (<div key={b.id} className="flex items-center justify-between gap-2 border-b border-dashed border-green-100 py-2 text-sm last:border-0">
        <div className="flex items-center gap-3"><span className={`grid h-9 w-9 place-items-center rounded-full ${b.bought ? 'bg-brand text-white' : 'bg-amber-100 text-amber-700'}`}>{b.bought ? <Check size={18} /> : <ShoppingCart size={17} />}</span>
          <div><p className="font-semibold">{b.name}</p><p className="text-xs text-slate-500">{b.bought ? `Sudah dibeli${b.bought_at ? ' · ' + tgl(b.bought_at) : ''}` : 'Rencana, belum dibeli'}</p></div></div>
        <div className="text-right"><p className="font-bold">{rp(b.bought ? b.actual_amount ?? b.amount : b.amount)}</p>{b.bought && Number(b.actual_amount) !== Number(b.amount) && <p className="text-xs text-slate-400">rencana {rp(b.amount)}</p>}</div></div>))}
      <div className="mt-1 flex justify-between rounded-xl bg-brand-soft p-2.5 text-sm font-extrabold text-brand-dark"><span>Total rencana</span><span>{rp(rencana)}</span></div></div>
    <SectionTitle icon={Users}>Pembayaran iuran · {lunasCount(g)} dari {h.data.length} lunas</SectionTitle>
    <div className="grid grid-cols-3 gap-1.5 rounded-3xl border border-green-100 bg-white p-2.5 shadow-sm">{h.data.map((x) => { const st = houseStatus(g, x.id)
      return (<div key={x.id} className="rounded-xl border border-green-100 bg-green-50/70 px-1 py-2 text-center"><p className="text-xs font-bold">{x.code}</p>
        <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${st.cls}`}>{st.label}</span>
        {st.paid > 0 && <p className="mt-0.5 text-[10px] text-slate-600">{rp(st.paid)}{st.kurang > 0 && ` / ${rp(g.dues_per_house)}`}{st.lebih > 0 && ` (+${rp(st.lebih)})`}</p>}</div>) })}</div></div>)
}
