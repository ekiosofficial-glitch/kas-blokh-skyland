import { supabase } from '../lib/supabase'
import { thisPeriod } from '../lib/format'
const ok = ({ data, error }) => { if (error) throw error; return data }

export const getSummary = async () => {
  const tx = ok(await supabase.from('cash_transactions').select('type,amount'))
  const st = ok(await supabase.from('settings').select('key,value').in('key', ['opening_balance', 'opening_label']))
  const set = Object.fromEntries(st.map((r) => [r.key, r.value]))
  const awal = Number(set.opening_balance || 0), label = set.opening_label || 'Saldo sisa tahun sebelumnya'
  const sum = (t) => tx.filter((x) => x.type === t).reduce((a, b) => a + Number(b.amount), 0)
  return { awal, label, masuk: sum('in'), keluar: sum('out'), saldo: awal + sum('in') - sum('out') }
}
export const setOpening = async (amount, label) =>
  ok(await supabase.from('settings').upsert([{ key: 'opening_balance', value: String(amount) }, { key: 'opening_label', value: label }]))
export const getSetting = async (key) => ok(await supabase.from('settings').select('value').eq('key', key).single()).value
export const getDues = async (period = thisPeriod()) =>
  ok(await supabase.from('monthly_dues').select('id,amount,period,houses(code,sort_order),monthly_dues_payments(id)').eq('period', period))
    .map((x) => ({ ...x, monthly_dues_payments: [].concat(x.monthly_dues_payments || []) })) // relasi one-to-one bisa null/objek
    .sort((a, b) => a.houses.sort_order - b.houses.sort_order)
export const getTransactions = async (ym) => {
  let q = supabase.from('cash_transactions').select('*').order('trx_date', { ascending: false }).order('id', { ascending: false })
  if (ym) { const [y, m] = ym.split('-').map(Number), n = new Date(y, m, 1)
    q = q.gte('trx_date', `${ym}-01`).lt('trx_date', `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-01`) } else q = q.limit(200)
  return ok(await q)
}
export const deleteTransaction = async (id) => ok(await supabase.from('cash_transactions').delete().eq('id', id))
export const getAgendas = async () =>
  ok(await supabase.from('agendas').select('*, agenda_budget_items(*), agenda_payments(id,house_id,amount)').order('created_at', { ascending: false }))

// ---- admin ----
export const generateDues = async (period = thisPeriod()) => ok(await supabase.rpc('generate_monthly_dues', { p_period: period }))
export const markPaid = async (due, paid_at) => ok(await supabase.from('monthly_dues_payments').insert({ due_id: due.id, amount: due.amount, paid_at }))
export const unmarkPaid = async (dueId) => ok(await supabase.from('monthly_dues_payments').delete().eq('due_id', dueId))
export const addTransaction = async (t) => ok(await supabase.from('cash_transactions').insert(t))
export const uploadNota = async (file) => {
  const path = `${Date.now()}-${file.name}`
  ok(await supabase.storage.from('attachments').upload(path, file))
  return supabase.storage.from('attachments').getPublicUrl(path).data.publicUrl
}

// ---- admin: agenda ----
export const getHouses = async () => ok(await supabase.from('houses').select('id,code').eq('active', true).order('sort_order'))
export const addAgenda = async (a) => ok(await supabase.from('agendas').insert(a))
export const setAgendaStatus = async (id, status) => ok(await supabase.from('agendas').update({ status }).eq('id', id))
export const deleteAgenda = async (id) => ok(await supabase.from('agendas').delete().eq('id', id))
export const addBudgetItem = async (i) => ok(await supabase.from('agenda_budget_items').insert(i))
export const deleteBudgetItem = async (id) => ok(await supabase.from('agenda_budget_items').delete().eq('id', id))
export const markAgendaPaid = async (agenda, houseId) =>
  ok(await supabase.from('agenda_payments').insert({ agenda_id: agenda.id, house_id: houseId, amount: agenda.dues_per_house }))
export const unmarkAgendaPaid = async (paymentId) => ok(await supabase.from('agenda_payments').delete().eq('id', paymentId))
export const getAudit = async () => ok(await supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(100))
export const generateRange = async (fromYm) => { // buat tagihan dari bulan terpilih sampai bulan ini
  const now = new Date(), end = now.getFullYear() * 12 + now.getMonth()
  let [y, m] = fromYm.split('-').map(Number); m -= 1
  for (let i = y * 12 + m; i <= end; i++) await generateDues(`${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}-01`)
}

// ---- agenda terpisah dari kas ----
export const getAgenda = async (id) => ok(await supabase.from('agendas').select('*, agenda_budget_items(*), agenda_payments(*)').eq('id', id).single())
export const updateBudgetItem = async (id, patch) => ok(await supabase.from('agenda_budget_items').update(patch).eq('id', id))
export const moveLeftoverToKas = async (g, amount, trx_date) => {
  const tx = ok(await supabase.from('cash_transactions').insert({ account_id: 1, type: 'in', category: 'agenda', amount, trx_date, description: `Sisa dana agenda ${g.title}` }).select('id').single())
  ok(await supabase.from('agendas').update({ transfer_tx: tx.id, status: 'selesai' }).eq('id', g.id))
}
export const getExpenses = async () =>
  ok(await supabase.from('cash_transactions').select('*').eq('type', 'out').order('trx_date', { ascending: false }).order('id', { ascending: false }).limit(1000))
export const addAgendaPayment = async (p) => ok(await supabase.from('agenda_payments').insert(p))
