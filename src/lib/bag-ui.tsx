import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

type BagUI = {
  isOpen: boolean
  /** Product ID that was just added, for the confirmation line in the bag. */
  justAdded: string | null
  openBag: () => void
  closeBag: () => void
  /** Open the bag and confirm what was added. */
  announceAdded: (productId: string) => void
}

const BagUIContext = createContext<BagUI | null>(null)

/** Open/closed state for the bag drawer. Purely presentational: cart contents live in src/lib/cart.tsx. */
export function BagUIProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const [justAdded, setJustAdded] = useState<string | null>(null)

  const openBag = useCallback(() => setIsOpen(true), [])
  const closeBag = useCallback(() => {
    setIsOpen(false)
    setJustAdded(null)
  }, [])
  const announceAdded = useCallback((productId: string) => {
    setJustAdded(productId)
    setIsOpen(true)
  }, [])

  const value = useMemo(() => ({ isOpen, justAdded, openBag, closeBag, announceAdded }), [isOpen, justAdded, openBag, closeBag, announceAdded])
  return <BagUIContext.Provider value={value}>{children}</BagUIContext.Provider>
}

export function useBagUI(): BagUI {
  const context = useContext(BagUIContext)
  if (!context) throw new Error('useBagUI must be used within BagUIProvider')
  return context
}
