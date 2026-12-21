<script setup lang="ts">
import { useApi } from '~/composables/useApi'
import { dateLong } from '~/utils/format'
const route = useRoute()
const { data, error } = await useApi<{ data: { slug: string; title: string; excerpt: string; date: string; readTime: number; art: string; tag: string; body: string[] } }>(() => `/posts/${route.params.slug}`, { key: `post-${route.params.slug}` })
if (error.value || !data.value) throw createError({ statusCode: 404, statusMessage: 'Article not found', fatal: true })
const post = computed(() => data.value!.data)
useSeoMeta({ title: () => post.value.title, description: () => post.value.excerpt, ogType: 'article' })
</script>

<template>
  <article>
    <PageHero :photo="post.art as any" :title="post.title" :lede="post.excerpt" crumb="Field notes">
      <p class="meta"><span class="tag">{{ post.tag }}</span>{{ dateLong(post.date) }}, {{ post.readTime }} min read</p>
    </PageHero>
    <div class="wrap body">
      <div class="prose">
        <p v-for="(p, i) in post.body" :key="i">{{ p }}</p>
      </div>
      <aside class="plate side">
        <div class="pp"><Photo :name="post.art as any" :ratio="4 / 5" sizes="340px" /></div>
        <NuxtLink :to="`/shop`" class="btn ghost block">Shop the gear</NuxtLink>
      </aside>
    </div>
    <div class="wrap back"><NuxtLink to="/blog" class="link-u">All field notes</NuxtLink></div>
  </article>
</template>

<style scoped>
.meta { margin-top: 1.4rem; font-size: .9rem; color: var(--steel-400); }
.tag { color: var(--fde); margin-right: .8rem; }
.body { display: grid; grid-template-columns: 1fr 340px; gap: 4rem; padding-block: 3.5rem 2rem; }
.prose p { font-size: 1.15rem; line-height: 1.75; color: var(--bone-dim); }
.prose p:first-child::first-line { color: var(--bone); }
.side { padding: 1.5rem; border: 1px solid var(--steel-700); display: grid; gap: 1rem; align-self: start; position: sticky; top: calc(var(--header-h) + 2rem); }
.back { padding-bottom: 6rem; }
.pp { aspect-ratio: 4/5; overflow: hidden; margin: -1.5rem -1.5rem 0; }
@media (max-width: 860px) { .body { grid-template-columns: 1fr; } .side { position: static; } }
</style>
