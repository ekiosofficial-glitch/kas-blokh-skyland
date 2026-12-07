export const rp = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID')
export const tgl = (d) => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
export const thisPeriod = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01` }
export const today = () => new Date().toLocaleDateString('sv-SE')
export const bulan = (ym) => new Date(ym + '-01').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
export const tglPanjang = (d = new Date()) => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
export const shiftMonth = (ym, n) => { const [y, m] = (ym || thisPeriod().slice(0, 7)).split('-').map(Number), d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` }
