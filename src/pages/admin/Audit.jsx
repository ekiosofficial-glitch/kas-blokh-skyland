import { getAudit } from '../../services/api'
import { useLoad } from '../../hooks/useLoad'
import { Card, Err } from '../../components/ui'
const aksi = { INSERT: 'Menambah', UPDATE: 'Mengubah', DELETE: 'Menghapus' }
const nama = { cash_transactions: 'mutasi kas', monthly_dues_payments: 'pembayaran iuran bulanan', agendas: 'agenda', agenda_payments: 'iuran agenda', agenda_budget_items: 'rincian anggaran' }
export default function Audit() {
  const { data, error } = useLoad(getAudit)
  if (!data) return <Err msg={error} />
  return (<Card><h2 className="mb-2 font-bold">Riwayat aktivitas (100 terakhir)</h2>
    {data.length === 0 && <p className="text-sm text-slate-500">Belum ada aktivitas.</p>}
    {data.map((l) => (<div key={l.id} className="border-t py-2 text-sm"><p className="font-semibold">{aksi[l.action]} {nama[l.table_name] || l.table_name}</p>
      <p className="text-xs text-slate-500">{new Date(l.created_at).toLocaleString('id-ID')} · {l.detail?.description || l.detail?.title || l.detail?.name || `#${l.row_id}`}</p></div>))}</Card>)
}
