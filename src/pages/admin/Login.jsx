import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
export default function Login() {
  const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [err, setErr] = useState(''), nav = useNavigate()
  const submit = async () => { const { error } = await supabase.auth.signInWithPassword({ email, password }); error ? setErr(error.message) : nav('/admin') }
  const inp = 'w-full rounded-lg border p-2'
  return (<div className="mx-auto mt-20 max-w-sm space-y-3 rounded-2xl border bg-white p-6">
    <h1 className="text-xl font-extrabold text-brand-dark">Masuk Admin</h1>
    <input className={inp} placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
    <input className={inp} type="password" placeholder="Kata sandi" value={password} onChange={(e) => setPassword(e.target.value)} />
    {err && <p className="text-sm text-red-700">{err}</p>}
    <button onClick={submit} className="w-full rounded-lg bg-brand py-2 font-semibold text-white">Masuk</button></div>)
}
