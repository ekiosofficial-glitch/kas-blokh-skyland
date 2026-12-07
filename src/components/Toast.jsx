import { createContext, useContext, useState, useCallback } from 'react'
const Ctx = createContext(() => {})
export const useToast = () => useContext(Ctx)
export function ToastProvider({ children }) {
  const [t, setT] = useState(null)
  const show = useCallback((text, err) => { setT({ text, err }); setTimeout(() => setT(null), 2800) }, [])
  return (<Ctx.Provider value={show}>{children}
    {t && <div className={`fixed bottom-5 left-1/2 z-50 max-w-[90vw] -translate-x-1/2 rounded-full px-4 py-2 text-sm font-semibold text-white shadow-lg ${t.err ? 'bg-red-600' : 'bg-brand-dark'}`}>{t.text}</div>}</Ctx.Provider>)
}
