'use client'

import { createContext, useCallback, useContext, useState, ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'

interface ToastContextValue {
  showToast: (text: string) => void
}

const ToastContext = createContext<ToastContextValue>({ showToast: () => {} })

export function useSiteToast(): ToastContextValue {
  return useContext(ToastContext)
}

export function SiteToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null)

  const showToast = useCallback((text: string) => {
    const id = Date.now()
    setToast({ id, text })
    setTimeout(() => {
      setToast((cur) => (cur?.id === id ? null : cur))
    }, 2600)
  }, [])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2 rounded-full border border-[var(--line-glow)] bg-[var(--bg-elevated)]/95 backdrop-blur-xl px-4 py-2 text-xs font-mono font-bold text-[var(--text)] shadow-2xl"
            role="status"
            aria-live="polite"
          >
            <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </ToastContext.Provider>
  )
}
