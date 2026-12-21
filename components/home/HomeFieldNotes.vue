<script setup lang="ts">
import { useApi } from '~/composables/useApi'
const { data } = await useApi<{ data: { slug: string; title: string; excerpt: string; date: string; readTime: number; art: string; tag: string }[] }>('/posts', { key: 'posts' })
</script>

<template>
  <section class="section">
    <div class="wrap">
      <div class="section-head">
        <div><p class="kicker">Field notes</p><h2>Learn before you buy</h2></div>
        <NuxtLink to="/blog" class="btn ghost">All articles</NuxtLink>
      </div>
      <div class="grid">
        <NuxtLink v-for="(p, i) in data?.data.slice(0, 3)" :key="p.slug" :to="`/blog/${p.slug}`" class="post" :class="{ lead: i === 0 }">
          <div class="pic"><Photo :name="p.art as any" :ratio="16 / 10" sizes="(max-width: 900px) 100vw, 40vw" /></div>
          <p class="meta"><span class="tag">{{ p.tag }}</span> {{ p.readTime }} min read</p>
          <h3>{{ p.title }}</h3>
          <p class="muted ex">{{ p.excerpt }}</p>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: 1.4fr 1fr 1fr; gap: 1.5rem; }
.pic { aspect-ratio: 16/10; overflow: hidden; border: 1px solid var(--steel-700); margin-bottom: 1rem; transition: border-color .25s; }
.pic :deep(.photo) { transition: transform .8s var(--ease); filter: saturate(.85) contrast(1.05); }
.post:hover .pic :deep(.photo) { transform: scale(1.05); }
.post:hover .pic { border-color: var(--fde); }
.post:hover h3 { color: var(--fde); }
.meta { font-size: .85rem; color: var(--steel-400); }
.tag { color: var(--fde); margin-right: .6rem; }
h3 { font-size: 1.7rem; margin: .4rem 0 .5rem; transition: color .2s; }
.lead h3 { font-size: 2.3rem; }
.ex { font-size: .95rem; }
@media (max-width: 900px) { .grid { grid-template-columns: 1fr; } }
</style>
