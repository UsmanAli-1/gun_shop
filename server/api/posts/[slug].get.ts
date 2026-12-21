import { posts } from '~~/server/data/catalog'

export default defineEventHandler((event) => {
  const post = posts.find((p) => p.slug === getRouterParam(event, 'slug'))
  if (!post) throw createError({ statusCode: 404, statusMessage: 'Post not found' })
  return { data: post }
})
