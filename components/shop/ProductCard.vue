<script setup lang="ts">
import { useCart } from '~/composables/useCart'
import { money } from '~/utils/format'
import type { Product } from '~~/server/data/catalog'
const props = defineProps<{ product: Product }>()
const cart = useCart()
const catName = computed(() => ({
  handguns: 'Handgun', rifles: 'Rifle', 'dot-sights': 'Dot sight', lpvo: 'LPVO', 'prism-scopes': 'Prism scope',
  riflescopes: 'Riflescope', holsters: 'Holster', mounts: 'Mount', armor: 'Body armor', gear: 'Range gear',
}[props.product.category] ?? ''))

function quickAdd() {
  const p = props.product
  cart.add({ slug: p.slug, name: p.name, price: p.price, art: p.art, media: p.media[0], variant: p.variants?.[0]?.options[0], firearm: p.firearm })
}
</script>

<template>
  <article class="card">
    <NuxtLink :to="`/product/${product.slug}`" class="media" :aria-label="product.name">
      <span v-if="product.badge" class="badge" :class="product.badge.toLowerCase().replace(' ', '-')">{{ product.badge }}</span>
      <ProductMedia :media="product.media[0]" :alt="product.name" sizes="(max-width: 700px) 92vw, 340px" />
    </NuxtLink>
    <div class="body">
      <p class="cat">{{ catName }}</p>
      <h3><NuxtLink :to="`/product/${product.slug}`">{{ product.name }}</NuxtLink></h3>
      <p class="short">{{ product.short }}</p>
      <div class="foot">
        <p class="price">
          <strong>{{ money(product.price) }}</strong>
          <s v-if="product.compareAt">{{ money(product.compareAt) }}</s>
        </p>
        <p class="rating" :aria-label="`Rated ${product.rating} out of 5`">
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 .8l1.6 3.4 3.7.4-2.8 2.5.8 3.7L6 9 2.7 10.8l.8-3.7L.7 4.6l3.7-.4z" fill="currentColor" /></svg>
          {{ product.rating.toFixed(1) }} <span>({{ product.reviewCount }})</span>
        </p>
      </div>
      <button v-if="!product.firearm" class="add" @click="quickAdd">Add to cart</button>
      <NuxtLink v-else :to="`/product/${product.slug}`" class="add">View details</NuxtLink>
    </div>
  </article>
</template>

<style scoped>
.card { position: relative; display: grid; grid-template-rows: auto 1fr; background: var(--steel-850); border: 1px solid var(--steel-700); transition: border-color .25s; }
.card:hover { border-color: var(--steel-600); }
.media { position: relative; aspect-ratio: 4 / 3; display: block; overflow: hidden; }
.media::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 70%, rgba(var(--ink-rgb),.35)); pointer-events: none; }
.card:hover .media :deep(.photo), .card:hover .media :deep(img) { transform: scale(1.05); }
.media :deep(img) { transition: transform .8s var(--ease); }
.badge { position: absolute; top: .8rem; left: .8rem; z-index: 1; padding: .2rem .55rem; font-size: .78rem; font-weight: 600; background: var(--bone); color: var(--steel-950); }
.badge.deal { background: var(--fde); }
.badge.open-box { background: var(--steel-600); color: var(--bone); }
.body { display: grid; grid-template-rows: auto auto 1fr auto auto; padding: 1.1rem 1.2rem 1.2rem; border-top: 1px solid var(--steel-700); }
.cat { font-size: .82rem; color: var(--fde); }
h3 { font-size: 1.65rem; margin: .25rem 0 .4rem; }
h3 a:hover { color: var(--fde); }
.short { color: var(--steel-300); font-size: .92rem; line-height: 1.45; }
.foot { display: flex; justify-content: space-between; align-items: baseline; margin-top: 1rem; }
.price strong { font-size: 1.15rem; }
.price s { color: var(--steel-400); margin-left: .45rem; font-size: .9rem; }
.rating { display: inline-flex; align-items: center; gap: .3rem; font-size: .85rem; color: var(--bone-dim); }
.rating svg { color: var(--fde); }
.rating span { color: var(--steel-400); }
.add { margin-top: 1rem; min-height: 44px; display: grid; place-items: center; background: transparent; border: 1px solid var(--steel-600); font-weight: 600; font-size: .92rem; transition: background .2s, color .2s, border-color .2s; }
.add:hover { background: var(--fde); border-color: var(--fde); color: var(--steel-950); }
</style>
