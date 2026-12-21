import { products } from '~~/server/data/catalog'

// POST /api/orders { items: [{ slug, qty, variant }], customer: {...} }
export default defineEventHandler(async (event) => {
  const body = (await readBody(event)) || {}
  const items = Array.isArray(body.items) ? body.items : []
  if (!items.length) throw createError({ statusCode: 422, statusMessage: 'Cart is empty' })
  let subtotal = 0
  for (const i of items) {
    const p = products.find((x) => x.slug === i.slug)
    if (!p) throw createError({ statusCode: 422, statusMessage: `Unknown product ${i.slug}` })
    subtotal += p.price * Math.max(1, Number(i.qty) || 1)
  }
  return { data: { number: `IV-${Date.now().toString().slice(-7)}`, subtotal, status: 'pending' } }
})
