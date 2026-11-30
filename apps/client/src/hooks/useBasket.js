import { useState } from 'react'

export function useBasket(menus = []) {
  const [quantities, setQuantities] = useState({})

  const increase = (id) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: (prev[id] ?? 0) + 1,
    }))
  }

  const decrease = (id) => {
    setQuantities((prev) => {
      const current = prev[id] ?? 0
      if (current <= 1) {
        const next = { ...prev }
        delete next[id]
        return next
      }
      return { ...prev, [id]: current - 1 }
    })
  }

  const reset = () => setQuantities({})

  const items = menus
    .filter((item) => (quantities[item.id] ?? 0) > 0)
    .map((item) => ({ ...item, quantity: quantities[item.id] }))

  return { items, increase, decrease, reset }
}
