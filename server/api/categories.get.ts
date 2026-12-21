import { categories, products } from '~~/server/data/catalog'

export default defineEventHandler(() => ({
  data: categories.map((c) => ({ ...c, count: products.filter((p) => p.category === c.slug).length })),
}))
