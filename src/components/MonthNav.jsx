import { ChevronLeft, ChevronRight } from 'lucide-react'
import { bulan, shiftMonth } from '../lib/format'
export default function MonthNav({ value, onChange }) {
  const b = 'grid h-10 w-10 place-items-center rounded-full bg-brand-soft text-brand-dark transition active:scale-95'
  return (<div className="flex items-center justify-between rounded-2xl border border-green-200 bg-white p-2 shadow-sm">
    <button className={b} aria-label="Bulan sebelumnya" onClick={() => onChange(shiftMonth(value, -1))}><ChevronLeft size={20} /></button>
    <label className="text-center"><span className="block text-base font-extrabold capitalize text-brand-dark">{value ? bulan(value) : 'Semua bulan'}</span>
      <input type="month" value={value} onChange={(e) => e.target.value && onChange(e.target.value)} className="bg-transparent text-xs text-slate-500" /></label>
    <button className={b} aria-label="Bulan berikutnya" onClick={() => onChange(shiftMonth(value, 1))}><ChevronRight size={20} /></button></div>)
}
