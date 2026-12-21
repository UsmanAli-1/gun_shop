<script setup lang="ts">
import { useApi } from '~/composables/useApi'
import type { Product } from '~~/server/data/catalog'
const { data } = await useApi<{ data: Product[] }>('/products', { query: { featured: 1 }, key: 'featured' })
const rail = ref<HTMLElement>()
const scrollBy = (dir: number) => rail.value?.scrollBy({ left: dir * rail.value.clientWidth * 0.8, behavior: 'smooth' })
</script>

<template>
  <section class="section">
    <div class="wrap">
      <div class="section-head">
        <div>
          <p class="kicker">Featured</p>
          <h2>On the bench this month</h2>
        </div>
        <div class="ctrl">
          <button class="arrow" aria-label="Previous" @click="scrollBy(-1)"><svg width="18" height="18" viewBox="0 0 18 18"><path d="M11 3L5 9l6 6" fill="none" stroke="currentColor" stroke-width="1.8" /></svg></button>
          <button class="arrow" aria-label="Next" @click="scrollBy(1)"><svg width="18" height="18" viewBox="0 0 18 18"><path d="M7 3l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" /></svg></button>
          <NuxtLink to="/shop" class="btn ghost">All products</NuxtLink>
        </div>
      </div>
    </div>
    <div ref="rail" class="rail">
      <ProductCard v-for="p in data?.data" :key="p.id" :product="p" />
    </div>
  </section>
</template>

<style scoped>
.ctrl { display: flex; gap: .5rem; }
.arrow { width: 48px; height: 48px; display: grid; place-items: center; background: none; border: 1px solid var(--steel-600); }
.arrow:hover { border-color: var(--bone); }
.rail {
  display: grid; grid-auto-flow: column; grid-auto-columns: minmax(280px, 340px); gap: 1rem;
  overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none;
  padding-inline: max(var(--gutter), calc((100vw - var(--wrap)) / 2 + var(--gutter)));
  scroll-padding-inline: max(var(--gutter), calc((100vw - var(--wrap)) / 2 + var(--gutter)));
}
.rail::-webkit-scrollbar { display: none; }
.rail > * { scroll-snap-align: start; }
@media (max-width: 640px) { .arrow { display: none; } }
</style>
