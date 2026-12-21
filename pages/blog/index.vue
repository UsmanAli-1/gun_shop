<script setup lang="ts">
import { useApi } from '~/composables/useApi'
import { dateLong } from '~/utils/format'
useSeoMeta({ title: 'Field notes', description: 'Buying guides, carry advice and range notes from our team.' })
const { data } = await useApi<{ data: { slug: string; title: string; excerpt: string; date: string; readTime: number; art: string; tag: string }[] }>('/posts', { key: 'posts' })
</script>

<template>
  <div>
    <PageHero photo="scopeTrees" title="Field notes" lede="Buying guides, carry advice and range notes from the people who test our gear." />
    <section class="section">
      <div class="wrap list">
        <NuxtLink v-for="(p, i) in data?.data" :key="p.slug" :to="`/blog/${p.slug}`" class="post">
          <div class="pic"><Photo :name="p.art as any" :ratio="16 / 10" sizes="(max-width: 760px) 100vw, 340px" /></div>
          <div>
            <p class="meta"><span class="tag">{{ p.tag }}</span>{{ dateLong(p.date) }}, {{ p.readTime }} min read</p>
            <h2>{{ p.title }}</h2>
            <p class="ex">{{ p.excerpt }}</p>
          </div>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.list { display: grid; gap: 0; }
.post { display: grid; grid-template-columns: 340px 1fr; gap: 2.5rem; align-items: center; padding: 2rem 0; border-top: 1px solid var(--steel-700); }
.pic { aspect-ratio: 16/10; overflow: hidden; border: 1px solid var(--steel-700); transition: border-color .25s; }
.post:hover .pic { border-color: var(--fde); }
.post:hover h2 { color: var(--fde); }
.meta { font-size: .88rem; color: var(--steel-400); }
.tag { color: var(--fde); margin-right: .8rem; }
h2 { font-size: var(--step-3); margin: .5rem 0 .7rem; transition: color .2s; }
.ex { color: var(--bone-dim); max-width: 56ch; }
@media (max-width: 760px) { .post { grid-template-columns: 1fr; gap: 1rem; } }
</style>
