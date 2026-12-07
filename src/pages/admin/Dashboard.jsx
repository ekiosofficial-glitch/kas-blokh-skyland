import { useState } from 'react'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Heart, Loader2, Trash2 } from 'lucide-react'
import { getDues, generateDues, generateRange, markPaid, unmarkPaid, addTransaction, deleteTransaction, getTransactions, uploadNota, getSummary, setOpening } from '../../services/api'
import { useLoad } from '../../hooks/useLoad'
import { useToast } from '../../components/Toast'
import { rp, tgl, thisPeriod, today, bulan } from '../../lib/format'
import { Card, Err, Ringkasan } from '../../components/ui'
const shift = (ym, n) => { const [y, m] = ym.split('-').map(Number), d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` }
const inp = 'rounded-lg border p-2 focus:outline-none focus:ring-2 focus:ring-brand/40'
const btn = 'rounded-lg bg-brand px-4 py-2 font-semibold text-white transition hover:bg-brand-dark active:scale-95 disabled:opacity-50'
const Stat = ({ label, val, cls = '' }) => <div className={`rounded-2xl border bg-white p-3 ${cls}`}><p className="text-xs text-slate-500">{label}</p><p className="font-extrabold">{val}</p></div>

export default function Dashboard() {
  const toast = useToast()
  const [period, setPeriod] = useState(thisPeriod().slice(0, 7)), [tglBayar, setTglBayar] = useState(today()), [tab, setTab] = useState('mutasi'), [busy, setBusy] = useState(null)
  // tanggal bayar otomatis ikut bulan yang dipilih (hari ini hanya untuk bulan berjalan)
  const pickPeriod = (ym) => { setPeriod(ym); setTglBayar(ym === thisPeriod().slice(0, 7) ? today() : `${ym}-01`) }
  const d = useLoad(() => getDues(period + '-01'), [period]), m = useLoad(() => getTransactions(period), [period]), s = useLoad(getSummary)
  const [f, setF] = useState({ type: 'out', amount: '', description: '', trx_date: today() }), [file, setFile] = useState(null)
  const [inf, setInf] = useState({ donor: '', amount: '', trx_date: today(), note: '' }), [op, setOp] = useState(null)
  const reload = () => { d.reload(); m.reload(); s.reload() }
  const run = async (fn, ok = 'Tersimpan', key = 'x') => { setBusy(key); try { await fn(); reload(); toast(ok) } catch (e) { toast(e.message, true) } setBusy(null) }
  const sum = (fn) => (m.data || []).filter(fn).reduce((a, t) => a + Number(t.amount), 0)
  const lunas = (d.data || []).filter((x) => x.monthly_dues_payments.length).length
  const pct = d.data?.length ? Math.round((lunas / d.data.length) * 100) : 0
  const opv = op || (s.data ? { amount: s.data.awal || '', label: s.data.label } : { amount: '', label: '' })
  return (<div className="space-y-4">
    <Stat label="Saldo kas total" val={s.data ? rp(s.data.saldo) : '…'} cls="!bg-brand !text-white [&>p:first-child]:!text-white/80" />
    {m.data && <Ringkasan tx={m.data} title={`Ringkasan ${bulan(period)}`} />}
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <button onClick={() => pickPeriod(shift(period, -1))} className="rounded-full border p-2 hover:bg-brand-soft" aria-label="Bulan sebelumnya"><ChevronLeft size={18} /></button>
        <label className="text-center"><span className="block text-lg font-extrabold capitalize text-brand-dark">{bulan(period)}</span>
          <input type="month" className="text-xs text-slate-500" value={period} onChange={(e) => e.target.value && pickPeriod(e.target.value)} /></label>
        <button onClick={() => pickPeriod(shift(period, 1))} className="rounded-full border p-2 hover:bg-brand-soft" aria-label="Bulan berikutnya"><ChevronRight size={18} /></button></div>
      <div className="mb-1 flex justify-between text-sm"><span>{lunas} dari {d.data?.length || 0} rumah lunas</span><span className="font-bold">{pct}%</span></div>
      <div className="mb-3 h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-brand transition-all duration-500" style={{ width: pct + '%' }} /></div>
      <div className="mb-3 flex flex-wrap items-end gap-2 text-sm">
        <label>Tanggal bayar<br /><input type="date" className={inp} value={tglBayar} onChange={(e) => setTglBayar(e.target.value)} /></label>
        <button disabled={busy === 'gen'} onClick={() => run(() => generateDues(period + '-01'), 'Tagihan dibuat', 'gen')} className="rounded-lg bg-brand-soft px-3 py-2 font-semibold text-brand-dark hover:bg-green-200">Buat tagihan bulan ini</button>
        <button disabled={busy === 'gen'} onClick={() => run(() => generateRange(period), 'Tagihan dibuat', 'gen')} className="rounded-lg bg-brand-soft px-3 py-2 font-semibold text-brand-dark hover:bg-green-200">Buat s/d sekarang</button>
        {tglBayar.slice(0, 7) !== period && <p className="w-full rounded-lg bg-amber-50 p-2 text-xs text-amber-800">Tanggal bayar jatuh di {bulan(tglBayar.slice(0, 7))}, jadi pemasukannya tampil di mutasi bulan itu. Ubah tanggalnya jika keliru.</p>}</div>
      {!d.data ? <Err msg={d.error} /> : d.data.length === 0 ? <p className="text-sm text-slate-500">Belum ada tagihan {bulan(period)}. Klik "Buat tagihan bulan ini".</p> :
        <><p className="mb-1 text-xs text-slate-500">Ketuk rumah untuk menandai lunas / membatalkan</p>
        <div className="grid grid-cols-5 gap-1.5">{d.data.map((x) => { const paid = x.monthly_dues_payments.length > 0
          return (<button key={x.id} disabled={busy === x.id} onClick={() => { if (paid && !confirm(`Batalkan pembayaran ${x.houses.code}?`)) return
              run(() => paid ? unmarkPaid(x.id) : markPaid(x, tglBayar), paid ? `${x.houses.code} dibatalkan` : `${x.houses.code} lunas`, x.id) }}
            className={`rounded-xl border py-2.5 text-center transition active:scale-95 ${paid ? 'border-brand bg-brand text-white' : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'}`}>
            <p className="text-sm font-bold">{x.houses.code}</p><p className="text-[11px]">{busy === x.id ? <Loader2 size={12} className="mx-auto animate-spin" /> : paid ? 'Lunas' : 'Belum'}</p></button>) })}</div></>}
    </Card>
    <Card>
      <div className="mb-3 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 text-sm font-semibold">{[['mutasi', 'Catat mutasi'], ['infaq', 'Infaq / amal'], ['saldo', 'Saldo awal']].map(([k, l]) => (
        <button key={k} onClick={() => setTab(k)} className={`rounded-lg py-1.5 transition ${tab === k ? 'bg-white text-brand-dark shadow' : 'text-slate-500'}`}>{l}</button>))}</div>
      {tab === 'mutasi' && <div className="space-y-2">
        <div className="flex flex-wrap gap-2"><select className={inp} value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}><option value="out">Pengeluaran</option><option value="in">Pemasukan</option></select>
          <input className={`${inp} min-w-0 flex-1`} type="number" placeholder="Jumlah (Rp)" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} />
          <input type="date" className={inp} value={f.trx_date} onChange={(e) => setF({ ...f, trx_date: e.target.value })} /></div>
        <input className={`${inp} w-full`} placeholder="Keterangan" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
        <input type="file" accept="image/*" className="text-sm" onChange={(e) => setFile(e.target.files[0])} />
        <button disabled={busy === 'mut' || !f.amount || !f.description} className={btn} onClick={() => run(async () => { const note_url = file ? await uploadNota(file) : null
          await addTransaction({ ...f, amount: Number(f.amount), account_id: 1, note_url, category: 'umum' }); setF({ type: 'out', amount: '', description: '', trx_date: today() }); setFile(null) }, 'Mutasi tersimpan', 'mut')}>Simpan mutasi</button></div>}
      {tab === 'infaq' && <div className="space-y-2">
        <div className="flex gap-2"><input className={`${inp} min-w-0 flex-1`} placeholder="Nama donatur (kosongkan = Hamba Allah)" value={inf.donor} onChange={(e) => setInf({ ...inf, donor: e.target.value })} />
          <input type="date" className={inp} value={inf.trx_date} onChange={(e) => setInf({ ...inf, trx_date: e.target.value })} /></div>
        <input className={`${inp} w-full`} type="number" placeholder="Jumlah (Rp)" value={inf.amount} onChange={(e) => setInf({ ...inf, amount: e.target.value })} />
        <div className="flex flex-wrap gap-2">{[10000, 20000, 50000, 100000].map((n) => <button key={n} onClick={() => setInf({ ...inf, amount: String(n) })} className="rounded-full border px-3 py-1 text-sm hover:bg-brand-soft">{rp(n)}</button>)}</div>
        <input className={`${inp} w-full`} placeholder="Catatan (opsional)" value={inf.note} onChange={(e) => setInf({ ...inf, note: e.target.value })} />
        <button disabled={busy === 'inf' || !inf.amount} className={btn} onClick={() => run(async () => { await addTransaction({ type: 'in', category: 'infaq', account_id: 1, amount: Number(inf.amount), trx_date: inf.trx_date,
          description: `Infaq/amal - ${inf.donor.trim() || 'Hamba Allah'}${inf.note ? ` (${inf.note})` : ''}` }); setInf({ donor: '', amount: '', trx_date: today(), note: '' }) }, 'Infaq tercatat, masuk kas', 'inf')}>Catat infaq ke kas</button></div>}
      {tab === 'saldo' && <div className="space-y-2"><p className="text-xs text-slate-500">Saldo sisa tahun sebelumnya dihitung sebagai saldo awal, bukan pemasukan tahun ini.</p>
        <div className="flex gap-2"><input className={`${inp} flex-1`} value={opv.label} onChange={(e) => setOp({ ...opv, label: e.target.value })} />
          <input className={`${inp} w-36`} type="number" placeholder="Jumlah (Rp)" value={opv.amount} onChange={(e) => setOp({ ...opv, amount: e.target.value })} /></div>
        <button className={btn} onClick={() => run(async () => { await setOpening(Number(opv.amount || 0), opv.label); setOp(null) }, 'Saldo awal disimpan', 'op')}>Simpan saldo awal</button></div>}
    </Card>
    <Card><h2 className="mb-2 font-bold">Mutasi {bulan(period)}</h2>
      {!m.data ? <Err msg={m.error} /> : m.data.length === 0 ? <p className="text-sm text-slate-500">Belum ada mutasi bulan ini.</p> : m.data.map((t) => { const masuk = t.type === 'in', manual = ['umum', 'infaq'].includes(t.category)
        return (<div key={t.id} className="flex items-center gap-3 border-t py-2">
          <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-white ${t.category === 'infaq' ? 'bg-pink-500' : masuk ? 'bg-brand' : 'bg-red-500'}`}>{t.category === 'infaq' ? <Heart size={16} /> : masuk ? <ArrowUp size={16} /> : <ArrowDown size={16} />}</span>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{t.description}</p><p className="text-xs text-slate-500">{tgl(t.trx_date)}</p></div>
          <p className={`text-sm font-bold ${masuk ? 'text-brand' : 'text-red-600'}`}>{masuk ? '+' : '−'}{rp(t.amount)}</p>
          {manual && <button aria-label="Hapus" onClick={() => confirm('Hapus mutasi ini?') && run(() => deleteTransaction(t.id), 'Mutasi dihapus', 'del')} className="text-slate-400 hover:text-red-600"><Trash2 size={16} /></button>}</div>) })}</Card>
  </div>)
}
