<script setup lang="ts">
import { useApi } from '~/composables/useApi'
import type { Category, Product } from '~~/server/data/catalog'
import type { PhotoKey } from '~/utils/media'

const bannerPhoto: Record<string, PhotoKey> = {
  handguns: 'pistolBlack', rifles: 'rifleLog', 'dot-sights': 'handGun', lpvo: 'rifleScopeClose', 'prism-scopes': 'scopeTrees',
  riflescopes: 'sniperProne', holsters: 'holstersTable', mounts: 'rifleScopeSoil', armor: 'soldierVest', gear: 'pistolAmmo',
}

// Reusable catalog view: filters and sort live in the URL so results are shareable and SSR-friendly.
const props = withDefaults(defineProps<{ title: string; lede: string; photo?: PhotoKey; fixed?: Record<string, string>; showFilters?: boolean }>(), {
  photo: 'tacticalBlack', fixed: () => ({}), showFilters: true,
})

const route = useRoute()
const router = useRouter()
const { data: catRes } = await useApi<{ data: (Category & { count: number })[] }>('/categories', { key: 'categories' })

const selected = computed<string[]>(() => String(route.query.category || '').split(',').filter(Boolean))
const sort = computed(() => String(route.query.sort || 'featured'))
const q = computed(() => String(route.query.q || ''))

const query = computed(() => ({
  ...props.fixed,
  ...(selected.value.length ? { category: selected.value.join(',') } : {}),
  ...(route.query.deals ? { deals: 1 } : {}),
  ...(q.value ? { q: q.value } : {}),
  ...(sort.value !== 'featured' ? { sort: sort.value } : {}),
}))
const { data, pending } = await useApi<{ data: Product[]; meta: { total: number } }>('/products', { query, key: `listing-${route.path}`, watch: [query] })

const groups = computed(() => {
  const out: Record<string, (Category & { count: number })[]> = {}
  for (const c of catRes.value?.data ?? []) (out[c.group] ||= []).push(c)
  return out
})

const activeCat = computed(() => (selected.value.length === 1 ? catRes.value?.data.find((c) => c.slug === selected.value[0]) : undefined))
const heading = computed(() => (route.query.deals ? 'Deals' : activeCat.value?.name ?? props.title))
const blurb = computed(() => (route.query.deals ? 'Limited-time prices on optics, holsters and mounts.' : activeCat.value?.blurb ?? props.lede))
const heroPhoto = computed<PhotoKey>(() => (route.query.deals ? 'pistolMag' : activeCat.value ? bannerPhoto[activeCat.value.slug] ?? props.photo : props.photo))

function update(patch: Record<string, string | undefined>) {
  const next = { ...route.query, ...patch }
  Object.keys(next).forEach((k) => (next[k] === undefined || next[k] === '') && delete next[k])
  router.replace({ query: next })
}
function toggle(slug: string) {
  const set = new Set(selected.value)
  set.has(slug) ? set.delete(slug) : set.add(slug)
  update({ category: [...set].join(',') || undefined })
}
const filtersOpen = ref(false)

useSeoMeta({ title: () => heading.value, description: () => blurb.value })
</script>

<template>
  <div>
    <PageHero :key="heroPhoto" :photo="heroPhoto" :title="heading" :lede="blurb" :crumb="heading !== title ? `Shop / ${heading}` : 'Shop'" />

    <div class="wrap body" :class="{ nofilters: !showFilters }">
      <aside v-if="showFilters" class="filters" :class="{ open: filtersOpen }" aria-label="Filters">
        <div class="f-head">
          <p class="h">Filter</p>
          <button v-if="selected.length || route.query.deals" class="clear link-u" @click="update({ category: undefined, deals: undefined })">Clear all</button>
        </div>
        <fieldset v-for="(cats, g) in groups" :key="g">
          <legend>{{ g }}</legend>
          <label v-for="c in cats" :key="c.slug" class="check">
            <input type="checkbox" :checked="selected.includes(c.slug)" @change="toggle(c.slug)" />
            <span class="box" aria-hidden="true" />
            <span class="lbl">{{ c.name }}</span>
            <span class="n">{{ c.count }}</span>
          </label>
        </fieldset>
        <fieldset>
          <legend>Price</legend>
          <label class="check">
            <input type="checkbox" :checked="!!route.query.deals" @change="update({ deals: route.query.deals ? undefined : '1' })" />
            <span class="box" aria-hidden="true" /><span class="lbl">On sale</span>
          </label>
        </fieldset>
      </aside>

      <section class="results">
        <div class="toolbar">
          <p class="count" aria-live="polite">
            <template v-if="pending">Loading…</template>
            <template v-else>{{ data?.meta.total ?? 0 }} products<template v-if="q"> for “{{ q }}”</template></template>
          </p>
          <div class="tools">
            <button v-if="showFilters" class="btn ghost f-toggle" @click="filtersOpen = !filtersOpen">{{ filtersOpen ? 'Hide filters' : 'Filters' }}</button>
            <label class="sort">
              <span class="sr-only">Sort by</span>
              <select :value="sort" @change="update({ sort: ($event.target as HTMLSelectElement).value === 'featured' ? undefined : ($event.target as HTMLSelectElement).value })">
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="rating">Top rated</option>
                <option value="price_asc">Price, low to high</option>
                <option value="price_desc">Price, high to low</option>
              </select>
            </label>
          </div>
        </div>

        <div v-if="data?.data.length" class="grid" :class="{ dim: pending }">
          <ProductCard v-for="p in data.data" :key="p.id" :product="p" />
        </div>
        <div v-else-if="!pending" class="empty">
          <h2>No products match those filters</h2>
          <p class="muted">Remove a filter or search for something broader.</p>
          <NuxtLink to="/shop" class="btn">Show all products</NuxtLink>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.body { display: grid; grid-template-columns: 250px 1fr; gap: 3rem; padding-block: 3rem 6rem; }
.body.nofilters { grid-template-columns: 1fr; }
.filters { position: sticky; top: calc(var(--header-h) + 1.5rem); align-self: start; }
.f-head { display: flex; justify-content: space-between; align-items: baseline; padding-bottom: 1rem; border-bottom: 1px solid var(--steel-700); }
.f-head .h { font-family: var(--font-display); font-weight: 800; font-size: 1.5rem; }
.clear { background: none; border: 0; font-size: .85rem; color: var(--steel-300); }
fieldset { border: 0; padding: 1.2rem 0; margin: 0; border-bottom: 1px solid var(--steel-700); }
legend { font-family: var(--font-display); font-weight: 700; color: var(--fde); font-size: 1.05rem; margin-bottom: .6rem; float: left; width: 100%; }
.check { clear: both; display: grid; grid-template-columns: 18px 1fr auto; align-items: center; gap: .7rem; padding: .35rem 0; cursor: pointer; font-size: .95rem; }
.check input { position: absolute; opacity: 0; pointer-events: none; }
.box { width: 18px; height: 18px; border: 1px solid var(--steel-600); display: grid; place-items: center; }
.check input:checked + .box { background: var(--fde); border-color: var(--fde); }
.check input:checked + .box::after { content: ''; width: 9px; height: 5px; border: 2px solid var(--steel-950); border-top: 0; border-right: 0; transform: rotate(-45deg) translate(1px, -1px); }
.check input:focus-visible + .box { outline: 2px solid var(--fde); outline-offset: 2px; }
.check:hover .lbl { color: var(--fde); }
.n { font-size: .8rem; color: var(--steel-400); }

.toolbar { display: flex; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 1.5rem; }
.count { color: var(--steel-300); }
.tools { display: flex; gap: .6rem; }
.f-toggle { display: none; }
.sort select { min-height: 48px; padding: 0 2.4rem 0 1rem; background: var(--steel-950) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10'%3E%3Cpath d='M1 3l4 4 4-4' fill='none' stroke='%23A3ACB5' stroke-width='1.5'/%3E%3C/svg%3E") no-repeat right 1rem center; border: 1px solid var(--steel-600); appearance: none; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1rem; transition: opacity .2s; }
.grid.dim { opacity: .5; }
.empty { display: grid; justify-items: start; gap: 1rem; padding: 4rem 0; }
.empty h2 { font-size: var(--step-3); }

@media (max-width: 960px) {
  .body { grid-template-columns: 1fr; }
  .filters { position: static; display: none; }
  .filters.open { display: block; }
  .f-toggle { display: inline-flex; }
}
</style>
