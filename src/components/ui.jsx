export const Badge = ({ ok }) => (
  <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${ok ? 'bg-brand text-white' : 'bg-amber-300 text-amber-950'}`}>{ok ? 'Lunas' : 'Belum'}</span>)
export const Card = ({ className = '', children }) => <div className={`rounded-2xl border border-slate-200 bg-white p-4 ${className}`}>{children}</div>
export const Err = ({ msg }) => msg ? <p className="p-4 text-sm text-red-700">Gagal memuat data: {msg}</p> : <p className="p-4 text-sm text-slate-500">Memuat…</p>
export const StatusGrid = ({ dues }) => (
  <div className="grid grid-cols-5 gap-1.5">{dues.map((x) => (
    <div key={x.id} className="rounded-xl border border-green-100 bg-green-50/60 px-1 py-2 text-center"><p className="mb-1 text-xs font-bold">{x.houses.code}</p><Badge ok={x.monthly_dues_payments.length > 0} /></div>))}</div>)

export function Ringkasan({ tx, title }) {
  const sum = (f) => tx.filter(f).reduce((a, t) => a + Number(t.amount), 0)
  const iuran = sum((t) => t.type === 'in' && t.category === 'iuran'), infaq = sum((t) => t.category === 'infaq')
  const sisaAg = sum((t) => t.category === 'agenda'), lain = sum((t) => t.type === 'in' && t.category === 'umum'), keluar = sum((t) => t.type === 'out')
  const Row = ({ l, v, cls = '' }) => <div className={`flex justify-between ${cls}`}><span>{l}</span><span className="font-semibold">{v}</span></div>
  const rp = (n) => 'Rp ' + Number(n).toLocaleString('id-ID')
  return (<div className="space-y-1 rounded-2xl border bg-white p-4 text-sm"><p className="font-extrabold text-brand-dark">{title}</p>
    <Row l="Total iuran" v={rp(iuran)} /><Row l="+ Infaq / amal" v={rp(infaq)} cls="text-pink-600" />
    {sisaAg > 0 && <Row l="+ Sisa dana agenda" v={rp(sisaAg)} />}{lain > 0 && <Row l="+ Pemasukan lain" v={rp(lain)} />}<Row l="− Pengeluaran" v={rp(keluar)} cls="text-red-600" />
    <div className="mt-1 flex justify-between border-t pt-2 text-base font-extrabold text-brand-dark"><span>Sisa bulan ini (final)</span><span>{rp(iuran + infaq + lain + sisaAg - keluar)}</span></div></div>)
}
