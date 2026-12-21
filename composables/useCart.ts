import { computed, watch, useState } from '#imports'

export interface CartLine {
  slug: string
  name: string
  price: number
  art: string
  media?: { photo?: string; render?: string; pos?: string }
  variant?: string
  qty: number
  firearm?: boolean
}

const KEY = 'ironvale.cart'

export function useCart() {
  const lines = useState<CartLine[]>('cart', () => [])
  const open = useState('cart-open', () => false)
  const hydrated = useState('cart-hydrated', () => false)

  if (import.meta.client && !hydrated.value) {
    hydrated.value = true
    try {
      const saved = localStorage.getItem(KEY)
      if (saved) lines.value = JSON.parse(saved)
    } catch {}
    watch(lines, (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)) } catch {} }, { deep: true })
  }

  const count = computed(() => lines.value.reduce((n, l) => n + l.qty, 0))
  const subtotal = computed(() => lines.value.reduce((n, l) => n + l.qty * l.price, 0))
  const hasFirearm = computed(() => lines.value.some((l) => l.firearm))

  const key = (l: { slug: string; variant?: string }) => `${l.slug}::${l.variant ?? ''}`

  function add(item: Omit<CartLine, 'qty'>, qty = 1) {
    const existing = lines.value.find((l) => key(l) === key(item))
    if (existing) existing.qty += qty
    else lines.value.push({ ...item, qty })
    open.value = true
  }
  function setQty(line: CartLine, qty: number) {
    if (qty <= 0) return remove(line)
    line.qty = qty
  }
  function remove(line: CartLine) {
    lines.value = lines.value.filter((l) => key(l) !== key(line))
  }
  function clear() { lines.value = [] }

  return { lines, open, count, subtotal, hasFirearm, add, setQty, remove, clear }
}
