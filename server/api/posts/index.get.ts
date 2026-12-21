import { posts } from '~~/server/data/catalog'

export default defineEventHandler(() => ({ data: posts.map(({ body, ...p }) => p) }))
