import { useEffect, useState, useCallback, useRef } from 'react'
// Mengosongkan data saat deps berubah (mis. ganti bulan) dan mengabaikan respon lama yang datang terlambat
export function useLoad(fn, deps = []) {
  const [data, setData] = useState(null), [error, setError] = useState(null)
  const fnRef = useRef(fn); fnRef.current = fn
  const seq = useRef(0)
  const load = useCallback((clear) => {
    const id = ++seq.current
    if (clear) setData(null)
    setError(null)
    return fnRef.current().then((r) => { if (id === seq.current) setData(r) }).catch((e) => { if (id === seq.current) setError(e.message) })
  }, [])
  useEffect(() => { load(true) }, deps)
  return { data, error, reload: () => load(false) }
}
