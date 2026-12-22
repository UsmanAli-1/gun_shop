<script setup lang="ts">
import { useCart } from '~/composables/useCart'
import { useApi } from '~/composables/useApi'
import { money } from '~/utils/format'
import type { Product } from '~~/server/data/catalog'

const route = useRoute()
const { brand } = useAppConfig()
const cart = useCart()

const { data, error } = await useApi<{ data: Product; related: Product[] }>(() => `/products/${route.params.slug}`, { key: `product-${route.params.slug}` })
if (error.value || !data.value) throw createError({ statusCode: 404, statusMessage: 'Product not found', fatal: true })

const product = computed(() => data.value!.data)
const choice = reactive<Record<string, string>>({})
watchEffect(() => product.value.variants?.forEach((v) => (choice[v.name] ||= v.options[0])))
const qty = ref(1)
const view = ref(0)
const gallery = computed(() => product.value.media.length ? product.value.media : [{ photo: 'glockBlack' }])
watch(() => route.params.slug, () => (view.value = 0))
// Hover-to-zoom on the main image.
const zoom = reactive({ on: false, x: 50, y: 50 })
function onMove(e: PointerEvent) {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  zoom.x = ((e.clientX - r.left) / r.width) * 100
  zoom.y = ((e.clientY - r.top) / r.height) * 100
}
const tab = ref<'details' | 'specs' | 'shipping'>('details')
const added = ref(false)

const variantLabel = computed(() => Object.values(choice).join(' / ') || undefined)
function addToCart() {
  const p = product.value
  cart.add({ slug: p.slug, name: p.name, price: p.price, art: p.art, media: p.media[0], variant: variantLabel.value, firearm: p.firearm }, qty.value)
  added.value = true
  setTimeout(() => (added.value = false), 1800)
}

const catLabel = computed(() => ({
  handguns: 'Handguns', rifles: 'Rifles', 'dot-sights': 'Dot sights', lpvo: 'Low power variables', 'prism-scopes': 'Prism scopes',
  riflescopes: 'Precision riflescopes', holsters: 'Holsters', mounts: 'Mounts & rings', armor: 'Body armor', gear: 'Range gear',
}[product.value.category]))

const config = useRuntimeConfig()
useSeoMeta({
  title: () => product.value.name,
  description: () => product.value.short,
  ogTitle: () => `${product.value.name} — ${brand.name}`,
  ogDescription: () => product.value.short,
})
useHead(() => ({
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org', '@type': 'Product', name: product.value.name, description: product.value.description,
      brand: { '@type': 'Brand', name: brand.name },
      aggregateRating: { '@type': 'AggregateRating', ratingValue: product.value.rating, reviewCount: product.value.reviewCount },
      offers: { '@type': 'Offer', price: Math.round(product.value.price * USD_TO_PKR), priceCurrency: 'PKR', availability: 'https://schema.org/InStock', url: `${config.public.siteUrl}/product/${product.value.slug}` },
    }),
  }],
}))
</script>

<template>
  <div class="pdp">
    <div class="wrap top">
      <nav class="crumbs" aria-label="Breadcrumb">
        <NuxtLink to="/">Home</NuxtLink><span>/</span>
        <NuxtLink :to="`/shop?category=${product.category}`">{{ catLabel }}</NuxtLink><span>/</span>
        <span>{{ product.name }}</span>
      </nav>

      <div class="layout">
        <section class="gallery" aria-label="Product images">
          <div class="main" :class="{ zoom: zoom.on }" @pointerenter="zoom.on = true" @pointerleave="zoom.on = false" @pointermove="onMove">
            <span v-if="product.badge" class="badge">{{ product.badge }}</span>
            <Transition name="swap" mode="out-in">
              <div :key="view" class="frame" :style="zoom.on ? { transform: 'scale(1.8)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : {}">
                <ProductMedia :media="gallery[view]" :alt="product.name" eager sizes="(max-width: 960px) 100vw, 55vw" />
              </div>
            </Transition>
            <span class="count">{{ view + 1 }} / {{ gallery.length }}</span>
          </div>
          <div v-if="gallery.length > 1" class="thumbs" role="tablist" aria-label="Product images">
            <button v-for="(m, i) in gallery" :key="i" role="tab" :aria-selected="view === i" :class="{ on: view === i }" @click="view = i">
              <ProductMedia :media="m" :alt="`${product.name}, image ${i + 1}`" sizes="140px" />
            </button>
          </div>
        </section>

        <section class="info">
          <p class="kicker">{{ catLabel }}</p>
          <h1 class="stencil">{{ product.name }}</h1>
          <p class="rating">
            <span class="stars" aria-hidden="true">
              <svg v-for="i in 5" :key="i" width="15" height="15" viewBox="0 0 12 12" :class="{ off: i > Math.round(product.rating) }"><path d="M6 .8l1.6 3.4 3.7.4-2.8 2.5.8 3.7L6 9 2.7 10.8l.8-3.7L.7 4.6l3.7-.4z" fill="currentColor" /></svg>
            </span>
            {{ product.rating.toFixed(1) }} from {{ product.reviewCount }} reviews
          </p>
          <p class="price">
            <strong>{{ money(product.price) }}</strong>
            <s v-if="product.compareAt">{{ money(product.compareAt) }}</s>
            <span v-if="product.compareAt" class="save">Save {{ money(product.compareAt - product.price) }}</span>
          </p>
          <p class="short">{{ product.short }}</p>

          <div v-for="v in product.variants" :key="v.name" class="variant">
            <p class="v-label">{{ v.name }}: <strong>{{ choice[v.name] }}</strong></p>
            <div class="opts" role="radiogroup" :aria-label="v.name">
              <button v-for="o in v.options" :key="o" role="radio" :aria-checked="choice[v.name] === o" :class="{ on: choice[v.name] === o }" @click="choice[v.name] = o">{{ o }}</button>
            </div>
          </div>

          <div class="buy">
            <div class="qty">
              <button aria-label="Decrease quantity" @click="qty = Math.max(1, qty - 1)">−</button>
              <input v-model.number="qty" type="number" min="1" aria-label="Quantity" />
              <button aria-label="Increase quantity" @click="qty++">+</button>
            </div>
            <button class="btn add" @click="addToCart">{{ added ? 'Added to cart' : 'Add to cart' }}</button>
          </div>

          <p class="stock" :class="{ low: product.stock < 10 }"><span class="pip" />{{ product.stock < 10 ? `Only ${product.stock} left` : 'In stock, ships in 1–2 business days' }}</p>
          <p v-if="product.firearm" class="notice">{{ brand.firearmNotice }}</p>

          <ul class="perks">
            <li><strong>Lifetime warranty</strong><span>Repair or replace, no receipt</span></li>
            <li><strong>Free shipping</strong><span>On orders over {{ money(brand.freeShippingOver) }}</span></li>
            <li><strong>30-day returns</strong><span>Unused, in original packaging</span></li>
          </ul>
        </section>
      </div>
    </div>

    <section class="detail">
      <div class="wrap">
        <div class="tabs" role="tablist">
          <button role="tab" :aria-selected="tab === 'details'" @click="tab = 'details'">Details</button>
          <button role="tab" :aria-selected="tab === 'specs'" @click="tab = 'specs'">Specifications</button>
          <button role="tab" :aria-selected="tab === 'shipping'" @click="tab = 'shipping'">Shipping & returns</button>
        </div>
        <div v-if="tab === 'details'" class="panel two">
          <p class="desc">{{ product.description }}</p>
          <ul class="features">
            <li v-for="f in product.features" :key="f">{{ f }}</li>
          </ul>
        </div>
        <div v-else-if="tab === 'specs'" class="panel">
          <dl class="specs">
            <div v-for="s in product.specs" :key="s.label"><dt>{{ s.label }}</dt><dd>{{ s.value }}</dd></div>
            <div><dt>Finish</dt><dd>{{ product.finish }}</dd></div>
            <div><dt>SKU</dt><dd>IV-{{ product.id }}</dd></div>
          </dl>
        </div>
        <div v-else class="panel prose">
          <p>Orders placed before 2pm on business days ship the same day. Optics, holsters and armor ship free on orders over {{ money(brand.freeShippingOver) }}.</p>
          <p v-if="product.firearm">{{ brand.firearmNotice }} You'll choose a dealer at checkout, and we'll email you when it arrives.</p>
          <p>Return unused items in their original packaging within 30 days for a full refund. <NuxtLink to="/policies/returns" class="link-u">Read the return policy</NuxtLink>.</p>
        </div>
      </div>
    </section>

    <section v-if="data?.related.length" class="section">
      <div class="wrap">
        <div class="section-head"><h2>Pairs well with</h2></div>
        <div class="related">
          <ProductCard v-for="p in data.related" :key="p.id" :product="p" />
        </div>
      </div>
    </section>

    <div class="sticky-buy">
      <div><strong>{{ product.name }}</strong><span>{{ money(product.price) }}</span></div>
      <button class="btn" @click="addToCart">{{ added ? 'Added' : 'Add to cart' }}</button>
    </div>
  </div>
</template>

<style scoped>
.top { padding-top: calc(var(--header-h) + 2rem); }
.layout { display: grid; grid-template-columns: 1.15fr 1fr; gap: clamp(2rem, 5vw, 5rem); padding-bottom: 4rem; }
.gallery { position: sticky; top: calc(var(--header-h) + 1.5rem); align-self: start; }
.main { position: relative; aspect-ratio: 4/3; border: 1px solid var(--steel-700); overflow: hidden; cursor: zoom-in; }
.frame { position: absolute; inset: 0; transition: transform .35s var(--ease); }
.count { position: absolute; right: 1rem; bottom: 1rem; z-index: 2; font-size: .8rem; padding: .2rem .55rem; background: rgba(var(--ink-rgb),.8); color: var(--bone-dim); }
.badge { position: absolute; z-index: 2; top: 1rem; left: 1rem; padding: .25rem .6rem; background: var(--bone); color: var(--steel-950); font-size: .82rem; font-weight: 600; }
.thumbs { display: grid; grid-template-columns: repeat(4, 1fr); gap: .75rem; margin-top: .75rem; }
.thumbs button { aspect-ratio: 4/3; border: 1px solid var(--steel-700); overflow: hidden; padding: 0; background: none; opacity: .65; transition: opacity .2s, border-color .2s; }
.thumbs button.on, .thumbs button:hover { border-color: var(--fde); opacity: 1; }

h1 { font-size: clamp(2.8rem, 2rem + 3vw, 5rem); margin: .4rem 0 .8rem; }
.rating { display: inline-flex; align-items: center; gap: .6rem; font-size: .92rem; color: var(--bone-dim); }
.stars { display: inline-flex; color: var(--fde); }
.stars .off { color: var(--steel-600); }
.price { display: flex; align-items: baseline; gap: .8rem; margin: 1.6rem 0 1rem; }
.price strong { font-family: var(--font-display); font-size: 2.6rem; }
.price s { color: var(--steel-400); }
.save { font-size: .85rem; color: var(--steel-950); background: var(--fde); padding: .1rem .5rem; }
.short { color: var(--bone-dim); font-size: 1.08rem; max-width: 46ch; }
.variant { margin-top: 1.8rem; }
.v-label { font-size: .92rem; color: var(--steel-300); margin-bottom: .6rem; }
.v-label strong { color: var(--bone); font-weight: 500; }
.opts { display: flex; flex-wrap: wrap; gap: .5rem; }
.opts button { min-height: 44px; padding: 0 1rem; background: none; border: 1px solid var(--steel-600); font-size: .92rem; }
.opts button:hover { border-color: var(--bone); }
.opts button.on { border-color: var(--fde); background: rgba(196, 164, 124, .12); color: var(--bone); }
.buy { display: grid; grid-template-columns: auto 1fr; gap: .75rem; margin-top: 2rem; }
.qty { display: flex; border: 1px solid var(--steel-600); }
.qty button { width: 44px; background: none; border: 0; font-size: 1.2rem; }
.qty button:hover { background: var(--steel-800); }
.qty input { width: 48px; text-align: center; background: none; border: 0; -moz-appearance: textfield; }
.qty input::-webkit-inner-spin-button { display: none; }
.add { min-height: 56px; font-size: 1.25rem; }
.stock { display: flex; align-items: center; gap: .6rem; margin-top: 1.2rem; font-size: .92rem; color: var(--steel-300); }
.pip { width: 8px; height: 8px; border-radius: 50%; background: var(--ok); }
.stock.low .pip { background: var(--fde); }
.notice { margin-top: 1.2rem; font-size: .88rem; color: var(--steel-300); padding: .8rem 1rem; border-left: 2px solid var(--fde); background: var(--steel-850); }
.perks { list-style: none; padding: 0; margin: 2rem 0 0; display: grid; grid-template-columns: repeat(3, 1fr); border-top: 1px solid var(--steel-700); }
.perks li { padding: 1.1rem 1rem 0 0; display: grid; gap: .2rem; }
.perks strong { font-family: var(--font-display); font-size: 1.2rem; }
.perks span { font-size: .82rem; color: var(--steel-400); }

.detail { border-top: 1px solid var(--steel-700); background: var(--steel-850); padding-block: 3rem 4rem; }
.tabs { display: flex; gap: 2rem; border-bottom: 1px solid var(--steel-700); margin-bottom: 2.5rem; overflow-x: auto; }
.tabs button { background: none; border: 0; padding: 0 0 1rem; font-family: var(--font-display); font-weight: 700; font-size: 1.4rem; color: var(--steel-400); border-bottom: 2px solid transparent; margin-bottom: -1px; white-space: nowrap; }
.tabs button[aria-selected='true'] { color: var(--bone); border-color: var(--fde); }
.panel.two { display: grid; grid-template-columns: 1.2fr 1fr; gap: 4rem; }
.desc { font-size: 1.15rem; line-height: 1.65; color: var(--bone-dim); max-width: 60ch; }
.features { list-style: none; padding: 0; margin: 0; }
.features li { padding: .9rem 0 .9rem 1.8rem; border-bottom: 1px solid var(--steel-700); position: relative; }
.features li::before { content: ''; position: absolute; left: 0; top: 1.35rem; width: 10px; height: 10px; border: 2px solid var(--fde); border-radius: 50%; }
.specs { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0 4rem; margin: 0; max-width: 900px; }
.specs div { display: flex; justify-content: space-between; padding: .9rem 0; border-bottom: 1px solid var(--steel-700); }
dt { color: var(--steel-300); }
dd { margin: 0; font-weight: 500; text-align: right; }
.related { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1rem; }

.sticky-buy { display: none; }
.swap-enter-active, .swap-leave-active { transition: opacity .2s; }
.swap-enter-from, .swap-leave-to { opacity: 0; }

@media (max-width: 960px) {
  .layout { grid-template-columns: 1fr; }
  .gallery { position: static; }
  .panel.two { grid-template-columns: 1fr; gap: 2rem; }
  .specs { grid-template-columns: 1fr; }
  .perks { grid-template-columns: 1fr; }
  .sticky-buy { display: flex; position: fixed; inset: auto 0 0; z-index: 40; justify-content: space-between; align-items: center; gap: 1rem; padding: .75rem var(--gutter); background: rgba(var(--ink-rgb), .95); backdrop-filter: blur(10px); border-top: 1px solid var(--steel-700); }
  .sticky-buy div { display: grid; font-size: .9rem; }
  .pdp { padding-bottom: 76px; }
}
</style>
