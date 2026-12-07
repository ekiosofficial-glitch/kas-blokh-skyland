// Kartu utama hijau cerah (seragam di semua halaman warga). icon: path gambar atau komponen lucide
export default function Hero({ icon, title, value, lines = [], tone = 'green' }) {
  const red = tone === 'red', Icon = typeof icon === 'string' ? null : icon
  return (<div className={`relative flex items-center gap-4 overflow-hidden rounded-3xl bg-gradient-to-r p-4 text-white shadow-lg ${red ? 'from-[#d93f3a] via-[#e5564e] to-[#f2795c] shadow-red-900/20' : 'from-[#0a8f48] via-[#12a559] to-[#1fb862] shadow-green-900/20'}`}>
    <svg aria-hidden="true" viewBox="0 0 200 110" className="pointer-events-none absolute bottom-0 right-0 h-full w-auto"><path d="M200 20 C150 40 120 80 70 110 L200 110 Z" fill="#fff" opacity=".14" /><path d="M200 55 C170 62 150 90 125 110 L200 110 Z" fill={red ? '#ffc2a8' : '#8be04e'} opacity=".8" /></svg>
    {Icon ? <span className={`relative grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white shadow-md ${red ? 'text-red-600' : 'text-brand'}`}><Icon size={34} /></span>
      : <img src={icon} alt="" className="relative h-20 w-20 shrink-0 drop-shadow-md" />}
    <div className="relative min-w-0 border-l border-white/50 pl-4"><p className="text-sm font-semibold">{title}</p>
      <p className="text-[1.6rem] font-extrabold leading-tight tracking-tight">{value}</p>{lines.map((l, i) => <p key={i} className="text-xs text-white/90">{l}</p>)}</div></div>)
}
