import { useState } from 'react'
import { getAgendas, getHouses, addAgenda, setAgendaStatus, deleteAgenda, addBudgetItem, deleteBudgetItem, markAgendaPaid, unmarkAgendaPaid, updateBudgetItem, moveLeftoverToKas, deleteTransaction, addAgendaPayment } from '../../services/api'
import { useLoad } from '../../hooks/useLoad'
import { rp, today, tgl } from '../../lib/format'
import { houseStatus } from '../../lib/agenda'
import { Card, Err } from '../../components/ui'
import { useToast } from '../../components/Toast'
export default function AdminAgenda() {
  const toast = useToast(), a = useLoad(getAgendas), h = useLoad(getHouses)
  const [t, setT] = useState({ title: '', dues_per_house: '' }), [item, setItem] = useState({}), [msg, setMsg] = useState('')
  const run = async (fn) => { try { setMsg(''); await fn(); a.reload(); toast('Tersimpan') } catch (e) { toast(e.message, true) } }
  const inp = 'rounded-lg border p-2'
  const [sel, setSel] = useState(null), [pay, setPay] = useState({ amount: '', paid_at: today(), note: '' })
  if (!a.data || !h.data) return <Err msg={a.error || h.error} />
  return (<div className="space-y-4">
    {msg && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{msg}</p>}
    <Card className="space-y-2"><h2 className="font-bold">Tambah agenda</h2>
      <div className="flex gap-2"><input className={`${inp} flex-1`} placeholder="Nama agenda, mis. Pemasangan Palang Pintu" value={t.title} onChange={(e) => setT({ ...t, title: e.target.value })} />
        <input className={`${inp} w-36`} type="number" placeholder="Iuran/rumah" value={t.dues_per_house} onChange={(e) => setT({ ...t, dues_per_house: e.target.value })} /></div>
      <button onClick={() => run(async () => { await addAgenda({ title: t.title, dues_per_house: Number(t.dues_per_house) }); setT({ title: '', dues_per_house: '' }) })} className="rounded-lg bg-brand px-4 py-2 font-semibold text-white">Simpan agenda</button></Card>
    {a.data.map((g) => { const i = item[g.id] || { name: '', amount: '' }, paidMap = Object.fromEntries(g.agenda_payments.map((p) => [p.house_id, p.id])),
      terkumpul = g.agenda_payments.reduce((x, p) => x + Number(p.amount), 0), terpakai = g.agenda_budget_items.filter((b) => b.bought).reduce((x, b) => x + Number(b.actual_amount ?? b.amount), 0), sisa = terkumpul - terpakai
      return (<Card key={g.id} className="space-y-3">
        <div className="flex items-start justify-between gap-2"><div><p className="font-bold text-brand-dark">{g.title}</p><p className="text-sm">Iuran {rp(g.dues_per_house)} / rumah · Terkumpul {rp(g.agenda_payments.reduce((s, p) => s + Number(p.amount), 0))}</p></div>
          <div className="flex items-center gap-2"><select className={inp} value={g.status} onChange={(e) => run(() => setAgendaStatus(g.id, e.target.value))}><option value="rencana">Rencana</option><option value="berjalan">Berjalan</option><option value="selesai">Selesai</option></select>
            <button onClick={() => confirm('Hapus agenda ini beserta rinciannya?') && run(() => deleteAgenda(g.id))} className="text-sm text-red-700">Hapus</button></div></div>
        <div className="rounded-xl bg-slate-50 p-3 text-sm"><div className="grid grid-cols-3 text-center"><div>Terkumpul<p className="font-bold">{rp(terkumpul)}</p></div><div>Terpakai<p className="font-bold">{rp(terpakai)}</p></div><div>Sisa dana<p className="font-bold text-brand-dark">{rp(sisa)}</p></div></div>
          <p className="mt-1 text-center text-xs text-slate-500">Dana agenda terpisah dari kas umum.</p>
          {g.transfer_tx ? <p className="mt-2 text-center text-xs">Sisa sudah dimasukkan ke kas. <button onClick={() => confirm('Batalkan pemindahan sisa ke kas?') && run(() => deleteTransaction(g.transfer_tx))} className="underline">Batalkan</button></p>
            : sisa > 0 && <button onClick={() => { const t = prompt('Tanggal masuk kas (YYYY-MM-DD)', today()); if (t) run(() => moveLeftoverToKas(g, sisa, t)) }} className="mt-2 w-full rounded-lg bg-brand py-1.5 font-semibold text-white">Masukkan sisa {rp(sisa)} ke kas</button>}</div>
        <div><p className="mb-1 text-sm font-semibold">Rincian anggaran / kebutuhan</p>
          {g.agenda_budget_items.map((b) => (<div key={b.id} className="flex flex-wrap items-center justify-between gap-2 border-t py-1.5 text-sm">
            <span className={b.bought ? 'text-slate-500' : ''}>{b.name}{b.bought && <em className="ml-1 text-xs text-brand">dibeli {rp(b.actual_amount ?? b.amount)}</em>}</span>
            <span className="flex items-center gap-2">{rp(b.amount)}
              {b.bought ? <button onClick={() => run(() => updateBudgetItem(b.id, { bought: false, actual_amount: null, bought_at: null }))} className="text-xs underline">Batal beli</button>
                : <button onClick={() => { const v = prompt(`Harga sebenarnya "${b.name}" (Rp)`, b.amount); if (v !== null) run(() => updateBudgetItem(b.id, { bought: true, actual_amount: Number(v), bought_at: today() })) }} className="rounded bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand-dark">Tandai dibeli</button>}
              <button onClick={() => run(() => deleteBudgetItem(b.id))} className="text-red-700">×</button></span></div>))}
          <div className="mt-1 flex gap-2"><input className={`${inp} flex-1`} placeholder="Kebutuhan, mis. besi" value={i.name} onChange={(e) => setItem({ ...item, [g.id]: { ...i, name: e.target.value } })} />
            <input className={`${inp} w-28`} type="number" placeholder="Rp" value={i.amount} onChange={(e) => setItem({ ...item, [g.id]: { ...i, amount: e.target.value } })} />
            <button onClick={() => run(async () => { await addBudgetItem({ agenda_id: g.id, name: i.name, amount: Number(i.amount || 0) }); setItem({ ...item, [g.id]: { name: '', amount: '' } }) })} className="rounded-lg bg-brand-soft px-3 font-semibold text-brand-dark">Tambah</button></div></div>
        <div><p className="mb-1 text-sm font-semibold">Pembayaran iuran (ketuk rumah untuk catat / lihat cicilan)</p>
          <div className="grid grid-cols-5 gap-1">{h.data.map((x) => { const st = houseStatus(g, x.id), on = sel?.g === g.id && sel?.h === x.id
            return (<button key={x.id} onClick={() => { setSel(on ? null : { g: g.id, h: x.id }); setPay({ amount: '', paid_at: today(), note: '' }) }}
              className={`rounded-lg py-1 text-xs font-bold ${on ? 'ring-2 ring-brand ring-offset-1' : ''} ${st.cls}`}>{x.code}<span className="block text-[9px] font-medium">{st.label}</span></button>) })}</div>
          {sel?.g === g.id && (() => { const hs = h.data.find((x) => x.id === sel.h), st = houseStatus(g, sel.h), list = g.agenda_payments.filter((p) => p.house_id === sel.h)
            return (<div className="mt-2 space-y-2 rounded-xl border border-brand/30 bg-brand-soft/40 p-3 text-sm">
              <p className="font-bold">{hs.code}: sudah bayar {rp(st.paid)} dari {rp(g.dues_per_house)}{st.kurang > 0 && <span className="text-amber-700"> (kurang {rp(st.kurang)})</span>}{st.lebih > 0 && <span className="text-teal-700"> (lebih {rp(st.lebih)})</span>}</p>
              {list.map((p) => (<div key={p.id} className="flex justify-between text-xs"><span>{tgl(p.paid_at)}{p.note && ` · ${p.note}`}</span><span>{rp(p.amount)} <button onClick={() => confirm('Hapus pembayaran ini?') && run(() => unmarkAgendaPaid(p.id))} className="ml-1 text-red-700">×</button></span></div>))}
              <div className="flex flex-wrap gap-2"><input type="number" className={`${inp} w-32`} placeholder="Jumlah (Rp)" value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value })} />
                <input type="date" className={inp} value={pay.paid_at} onChange={(e) => setPay({ ...pay, paid_at: e.target.value })} />
                <input className={`${inp} min-w-0 flex-1`} placeholder="Catatan, mis. cicilan ke-2" value={pay.note} onChange={(e) => setPay({ ...pay, note: e.target.value })} /></div>
              <div className="flex flex-wrap gap-2">{st.kurang > 0 && <button onClick={() => setPay({ ...pay, amount: String(st.kurang) })} className="rounded-full border bg-white px-3 py-1 text-xs">Lunasi sisa {rp(st.kurang)}</button>}
                <button disabled={!pay.amount} onClick={() => run(async () => { await addAgendaPayment({ agenda_id: g.id, house_id: sel.h, amount: Number(pay.amount), paid_at: pay.paid_at, note: pay.note || null }); setPay({ amount: '', paid_at: today(), note: '' }) })} className="rounded-lg bg-brand px-3 py-1.5 font-semibold text-white disabled:opacity-50">Catat pembayaran</button></div></div>) })()}
        </div></Card>) })}</div>)
}
