import { products, type Product } from '~~/server/data/catalog'

// GET /api/products?category=&q=&sort=&featured=&open_box=&page=&per_page=
// Mirrors a Laravel paginated resource: { data: [], meta: {} }
export default defineEventHandler((event) => {
  const q = getQuery(event)
  let list: Product[] = [...products]

  if (q.category) {
    const cats = String(q.category).split(',')
    list = list.filter((p) => cats.includes(p.category))
  }
  if (q.group === 'gear') list = list.filter((p) => ['armor', 'gear'].includes(p.category))
  if (q.featured) list = list.filter((p) => p.featured)
  if (q.open_box) list = list.filter((p) => p.openBox)
  if (q.deals) list = list.filter((p) => p.compareAt)
  if (q.q) {
    const term = String(q.q).toLowerCase()
    list = list.filter((p) => `${p.name} ${p.short} ${p.category}`.toLowerCase().includes(term))
  }

  switch (q.sort) {
    case 'price_asc': list.sort((a, b) => a.price - b.price); break
    case 'price_desc': list.sort((a, b) => b.price - a.price); break
    case 'rating': list.sort((a, b) => b.rating - a.rating); break
    case 'newest': list.sort((a, b) => Number(b.badge === 'New') - Number(a.badge === 'New')); break
  }

  const perPage = Math.min(Number(q.per_page) || 48, 100)
  const page = Math.max(Number(q.page) || 1, 1)
  const total = list.length

  return {
    data: list.slice((page - 1) * perPage, page * perPage),
    meta: { current_page: page, per_page: perPage, total, last_page: Math.max(1, Math.ceil(total / perPage)) },
  }
})
