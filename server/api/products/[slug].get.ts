import { products } from '~~/server/data/catalog'

// GET /api/products/:slug → { data: product, related: [] }
export default defineEventHandler((event) => {
  const slug = getRouterParam(event, 'slug')
  const product = products.find((p) => p.slug === slug)
  if (!product) throw createError({ statusCode: 404, statusMessage: 'Product not found' })
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4)
  return { data: product, related }
})
