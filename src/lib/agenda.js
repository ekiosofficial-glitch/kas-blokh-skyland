// Status pembayaran iuran agenda per rumah: Belum / Cicil / Lunas / Lebih
export const houseStatus = (g, hid) => {
  const t = Number(g.dues_per_house), paid = g.agenda_payments.filter((p) => p.house_id === hid).reduce((s, p) => s + Number(p.amount), 0)
  const kurang = Math.max(t - paid, 0), lebih = Math.max(paid - t, 0), base = { paid, kurang, lebih }
  if (paid === 0) return { ...base, label: 'Belum', cls: 'bg-amber-300 text-amber-950' }
  if (lebih > 0) return { ...base, label: 'Lebih', cls: 'bg-teal-600 text-white' }
  if (kurang > 0) return { ...base, label: 'Cicil', cls: 'bg-sky-200 text-sky-900' }
  return { ...base, label: 'Lunas', cls: 'bg-brand text-white' }
}
export const lunasCount = (g) => {
  const m = {}; g.agenda_payments.forEach((p) => { m[p.house_id] = (m[p.house_id] || 0) + Number(p.amount) })
  return Object.values(m).filter((v) => v > 0 && v >= Number(g.dues_per_house)).length
}
