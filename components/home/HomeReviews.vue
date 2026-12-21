<script setup lang="ts">
import { useApi } from '~/composables/useApi'
const { data } = await useApi<{ data: { id: number; product: string; productSlug: string; art: string; name: string; rating: number; text: string }[] }>('/reviews', { key: 'reviews' })
const idx = ref(0)
const list = computed(() => data.value?.data ?? [])
const current = computed(() => list.value[idx.value])
const go = (d: number) => (idx.value = (idx.value + d + list.value.length) % list.value.length)
</script>

<template>
  <section v-if="current" class="section reviews">
    <div class="wrap grid">
      <div class="left">
        <p class="kicker">From verified buyers</p>
        <h2>4.8 average across 9,400 reviews</h2>
        <div class="ctrl">
          <button aria-label="Previous review" @click="go(-1)"><svg width="18" height="18" viewBox="0 0 18 18"><path d="M11 3L5 9l6 6" fill="none" stroke="currentColor" stroke-width="1.8" /></svg></button>
          <span>{{ idx + 1 }} of {{ list.length }}</span>
          <button aria-label="Next review" @click="go(1)"><svg width="18" height="18" viewBox="0 0 18 18"><path d="M7 3l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" /></svg></button>
        </div>
      </div>
      <Transition name="swap" mode="out-in">
        <figure :key="current.id" class="quote">
          <div class="stars" :aria-label="`${current.rating} out of 5 stars`">
            <svg v-for="i in 5" :key="i" width="18" height="18" viewBox="0 0 12 12" :class="{ off: i > current.rating }"><path d="M6 .8l1.6 3.4 3.7.4-2.8 2.5.8 3.7L6 9 2.7 10.8l.8-3.7L.7 4.6l3.7-.4z" fill="currentColor" /></svg>
          </div>
          <blockquote>{{ current.text }}</blockquote>
          <figcaption>
            <NuxtLink :to="`/product/${current.productSlug}`" class="prod">
              <Photo :name="current.art as any" :ratio="4 / 3" sizes="90px" />
            </NuxtLink>
            <div>
              <strong>{{ current.name }}</strong>
              <span class="muted">Verified buyer, <NuxtLink :to="`/product/${current.productSlug}`" class="link-u">{{ current.product }}</NuxtLink></span>
            </div>
          </figcaption>
        </figure>
      </Transition>
    </div>
  </section>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: .8fr 1.2fr; gap: clamp(2rem, 6vw, 7rem); align-items: start; }
h2 { font-size: var(--step-3); margin-top: .6rem; max-width: 12ch; }
.ctrl { display: flex; align-items: center; gap: 1rem; margin-top: 2rem; color: var(--steel-300); font-size: .9rem; }
.ctrl button { width: 48px; height: 48px; display: grid; place-items: center; background: none; border: 1px solid var(--steel-600); }
.ctrl button:hover { border-color: var(--bone); }
.quote { margin: 0; min-height: 300px; }
.stars { display: flex; gap: 3px; color: var(--fde); }
.stars .off { color: var(--steel-600); }
blockquote { margin: 1.2rem 0 2rem; font-family: var(--font-display); font-weight: 700; font-size: clamp(1.8rem, 1.2rem + 1.8vw, 2.9rem); line-height: 1.12; }
figcaption { display: flex; align-items: center; gap: 1rem; }
.prod { width: 84px; aspect-ratio: 4/3; overflow: hidden; border: 1px solid var(--steel-700); display: block; }
figcaption strong { display: block; }
figcaption span { font-size: .9rem; }
.swap-enter-active, .swap-leave-active { transition: opacity .25s, transform .3s var(--ease); }
.swap-enter-from { opacity: 0; transform: translateY(12px); }
.swap-leave-to { opacity: 0; transform: translateY(-12px); }
@media (max-width: 860px) { .grid { grid-template-columns: 1fr; } }
</style>
