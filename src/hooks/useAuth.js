import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
export function useAuth() {
  const [session, setSession] = useState(undefined)
  const [isAdmin, setIsAdmin] = useState(false)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    if (!session) return setIsAdmin(false)
    supabase.from('profiles').select('role').eq('id', session.user.id).single().then(({ data }) => setIsAdmin(data?.role === 'admin'))
  }, [session])
  return { session, isAdmin, loading: session === undefined }
}
