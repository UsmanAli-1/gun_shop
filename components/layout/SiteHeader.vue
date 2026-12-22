<script setup lang="ts">
import { useCart } from '~/composables/useCart'
const cart = useCart()
const { theme, toggle: toggleTheme, init: initTheme } = useTheme()
const route = useRoute()
const scrolled = ref(false)
const menu = ref<string | null>(null)
const mobileOpen = ref(false)
const searchOpen = ref(false)
const searchTerm = ref('')

const shopGroups = [
  { title: 'Firearms', links: [{ label: 'Handguns', to: '/shop?category=handguns', note: 'Carry, duty, backcountry' }, { label: 'Rifles', to: '/shop?category=rifles', note: 'Carbines and precision' }] },
  { title: 'Optics', links: [
    { label: 'Dot sights', to: '/shop?category=dot-sights', note: 'Open and enclosed' },
    { label: 'Low power variables', to: '/shop?category=lpvo', note: '1-6x to 1-10x' },
    { label: 'Prism scopes', to: '/shop?category=prism-scopes', note: 'Etched reticles' },
    { label: 'Precision riflescopes', to: '/shop?category=riflescopes', note: 'Long range' },
  ] },
  { title: 'Carry & armor', links: [{ label: 'Holsters', to: '/shop?category=holsters', note: 'IWB, pocket, duty' }, { label: 'Mounts & rings', to: '/shop?category=mounts', note: 'Cantilevers, offsets' }, { label: 'Body armor', to: '/shop?category=armor', note: 'Plates, carriers, helmets' }] },
  { title: 'Save', links: [{ label: 'Deals', to: '/shop?deals=1', note: 'Limited-time prices' }, { label: 'Open box', to: '/open-box', note: 'Inspected returns' }, { label: 'Shop all', to: '/shop', note: 'Every product' }] },
]

const nav = [
  { key: 'shop', label: 'Shop', to: '/shop' },
  { key: 'gear', label: 'Armor & gear', to: '/gear' },
  { key: 'support', label: 'Support', children: [
    { label: 'Contact us', to: '/contact' }, { label: 'Start a return', to: '/returns' }, { label: 'Warranty claim', to: '/warranty' },
    { label: 'Shipping details', to: '/policies/shipping' }, { label: 'Return policy', to: '/policies/returns' }, { label: 'Warranty policy', to: '/policies/warranty' },
  ] },
  { key: 'programs', label: 'Programs', children: [{ label: 'Military & law enforcement', to: '/military' }, { label: 'Dealer application', to: '/dealers' }] },
  { key: 'about', label: 'About', children: [{ label: 'Our company', to: '/about' }, { label: 'Our story', to: '/about/story' }, { label: 'Our values', to: '/about/values' }] },
  { key: 'blog', label: 'Field notes', to: '/blog' },
]

function onScroll() { scrolled.value = window.scrollY > 24 }
onMounted(() => { initTheme(); onScroll(); window.addEventListener('scroll', onScroll, { passive: true }) })
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
watch(() => route.fullPath, () => { menu.value = null; mobileOpen.value = false; searchOpen.value = false })

let closeTimer: ReturnType<typeof setTimeout> | undefined
const openMenu = (k: string) => { clearTimeout(closeTimer); menu.value = k }
const closeMenu = () => { closeTimer = setTimeout(() => (menu.value = null), 140) }

function submitSearch() {
  if (!searchTerm.value.trim()) return
  navigateTo({ path: '/shop', query: { q: searchTerm.value.trim() } })
}
</script>

<template>
  <header class="hdr" :class="{ solid: scrolled || menu || mobileOpen || route.path !== '/' }" @keydown.esc="menu = null; searchOpen = false">
    <div class="bar wrap">
      <NuxtLink to="/" class="brand" aria-label="Home"><LogoMark /></NuxtLink>

      <nav class="primary" aria-label="Main">
        <div v-for="item in nav" :key="item.key" class="nav-item" @mouseenter="openMenu(item.key)" @mouseleave="closeMenu">
          <NuxtLink v-if="item.to" :to="item.to" class="nav-link" :aria-expanded="item.key === 'shop' ? menu === 'shop' : undefined" @focus="item.key === 'shop' && openMenu('shop')">{{ item.label }}</NuxtLink>
          <button v-else class="nav-link" :aria-expanded="menu === item.key" @click="menu = menu === item.key ? null : item.key">
            {{ item.label }}
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" /></svg>
          </button>
          <Transition name="drop">
            <div v-if="item.children && menu === item.key" class="dropdown">
              <NuxtLink v-for="c in item.children" :key="c.to" :to="c.to">{{ c.label }}</NuxtLink>
            </div>
          </Transition>
        </div>
      </nav>

      <div class="tools">
        <button class="icon-btn theme-btn" :aria-label="theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'" :title="theme === 'light' ? 'Dark mode' : 'Light mode'" @click="toggleTheme">
          <svg v-if="theme === 'dark'" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8" /><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg>
          <svg v-else width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" /></svg>
        </button>
        <button class="icon-btn" aria-label="Search" @click="searchOpen = !searchOpen">
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="1.8" /><path d="M16.5 16.5L21 21" stroke="currentColor" stroke-width="1.8" /></svg>
        </button>
        <NuxtLink to="/account/login" class="icon-btn hide-sm" aria-label="Account">
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="1.8" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" fill="none" stroke="currentColor" stroke-width="1.8" /></svg>
        </NuxtLink>
        <button class="icon-btn cart-btn" :aria-label="`Cart, ${cart.count.value} items`" @click="cart.open.value = true">
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2.5l2.2 11h11l2-8H6.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" /><circle cx="9" cy="19.5" r="1.5" fill="currentColor" /><circle cx="17" cy="19.5" r="1.5" fill="currentColor" /></svg>
          <ClientOnly><span v-if="cart.count.value" class="badge">{{ cart.count.value }}</span></ClientOnly>
        </button>
        <button class="icon-btn burger" :aria-expanded="mobileOpen" aria-label="Menu" @click="mobileOpen = !mobileOpen">
          <span /><span />
        </button>
      </div>
    </div>

    <!-- Shop mega menu -->
    <Transition name="drop">
      <div v-if="menu === 'shop'" class="mega" @mouseenter="openMenu('shop')" @mouseleave="closeMenu">
        <div class="wrap mega-grid">
          <div v-for="g in shopGroups" :key="g.title" class="mega-col">
            <p class="mega-title">{{ g.title }}</p>
            <NuxtLink v-for="l in g.links" :key="l.to" :to="l.to" class="mega-link">
              <span>{{ l.label }}</span><small>{{ l.note }}</small>
            </NuxtLink>
          </div>
          <NuxtLink to="/product/holosun-509t" class="mega-feature plate">
            <div class="mf-img"><ProductMedia :media="{ photo: 'dotClose' }" alt="Holosun 509T Enclosed" /></div>
            <div><small class="kicker">New</small><strong>Holosun 509T Enclosed</strong><span class="muted">Enclosed emitter for duty pistols</span></div>
          </NuxtLink>
        </div>
      </div>
    </Transition>

    <!-- Search -->
    <Transition name="drop">
      <form v-if="searchOpen" class="search wrap" role="search" @submit.prevent="submitSearch">
        <label for="q" class="sr-only">Search products</label>
        <input id="q" v-model="searchTerm" type="search" placeholder="Search pistols, optics, holsters…" autofocus />
        <button class="btn" type="submit">Search</button>
      </form>
    </Transition>

    <!-- Mobile drawer -->
    <Transition name="slide">
      <nav v-if="mobileOpen" class="mobile" aria-label="Mobile">
        <div class="wrap">
          <details v-for="g in shopGroups" :key="g.title" open>
            <summary>{{ g.title }}</summary>
            <NuxtLink v-for="l in g.links" :key="l.to" :to="l.to">{{ l.label }}</NuxtLink>
          </details>
          <NuxtLink to="/gear" class="m-top">Armor & gear</NuxtLink>
          <template v-for="item in nav.filter((n) => n.children)" :key="item.key">
            <details>
              <summary>{{ item.label }}</summary>
              <NuxtLink v-for="c in item.children" :key="c.to" :to="c.to">{{ c.label }}</NuxtLink>
            </details>
          </template>
          <NuxtLink to="/blog" class="m-top">Field notes</NuxtLink>
          <NuxtLink to="/account/login" class="m-top">Sign in</NuxtLink>
        </div>
      </nav>
    </Transition>
  </header>
</template>

<style scoped>
.hdr { position: fixed; inset: 0 0 auto; z-index: 50; transition: background .3s, border-color .3s; border-bottom: 1px solid transparent; }
.hdr.solid { background: rgba(var(--ink-rgb), .92); backdrop-filter: blur(14px); border-bottom-color: var(--steel-700); }
.bar { height: var(--header-h); display: flex; align-items: center; gap: 2rem; }
.brand { flex: none; }
.primary { display: flex; gap: .25rem; margin-inline: auto; }
.nav-item { position: relative; }
.nav-link { display: inline-flex; align-items: center; gap: .4rem; height: var(--header-h); padding: 0 .9rem; background: none; border: 0; font-family: var(--font-display); font-weight: 700; font-size: 1.12rem; letter-spacing: .02em; color: var(--bone-dim); transition: color .2s; }
.nav-link:hover, .nav-link[aria-expanded='true'], .nav-link.router-link-active { color: var(--bone); }
.dropdown { position: absolute; top: calc(var(--header-h) - 6px); left: 0; min-width: 240px; padding: .6rem; background: var(--steel-850); border: 1px solid var(--steel-700); display: grid; }
.dropdown a { padding: .6rem .8rem; color: var(--bone-dim); }
.dropdown a:hover { background: var(--steel-800); color: var(--bone); }

.tools { display: flex; gap: .25rem; align-items: center; }
.icon-btn { position: relative; display: grid; place-items: center; width: 44px; height: 44px; background: none; border: 0; color: var(--bone); }
.icon-btn:hover { color: var(--fde); }
.badge { position: absolute; top: 4px; right: 2px; min-width: 18px; height: 18px; padding: 0 4px; border-radius: 9px; background: var(--fde); color: var(--steel-950); font-size: .72rem; font-weight: 700; display: grid; place-items: center; }
.burger { display: none; gap: 6px; }
.burger span { display: block; width: 22px; height: 2px; background: currentColor; }

.mega { position: absolute; inset: var(--header-h) 0 auto; background: var(--steel-850); border-bottom: 1px solid var(--steel-700); }
.mega-grid { display: grid; grid-template-columns: repeat(4, 1fr) 1.4fr; gap: 2rem; padding-block: 2rem 2.5rem; }
.mega-title { font-family: var(--font-display); font-weight: 700; color: var(--fde); font-size: 1.05rem; margin-bottom: .75rem; }
.mega-link { display: grid; padding: .45rem 0; }
.mega-link span { font-weight: 500; }
.mega-link small { color: var(--steel-400); font-size: .85rem; }
.mega-link:hover span { color: var(--fde); }
.mega-feature { display: grid; grid-template-columns: 1fr; padding: 1rem 1.25rem 1.25rem; border: 1px solid var(--steel-700); }
.mf-img { height: 150px; margin: -1rem -1.25rem 1rem; }
.mega-feature strong { display: block; font-family: var(--font-display); font-size: 1.5rem; margin: .2rem 0; }
.mega-feature:hover { border-color: var(--fde); }

.search { display: flex; gap: .75rem; padding-block: 1rem 1.25rem; background: transparent; }
.search input { flex: 1; min-height: 52px; padding: 0 1rem; background: var(--steel-950); border: 1px solid var(--steel-600); font-size: 1.1rem; }
.search input:focus { outline: none; border-color: var(--fde); }

.mobile { position: fixed; inset: var(--header-h) 0 0; overflow-y: auto; background: var(--steel-900); padding-block: 1rem 3rem; }
.mobile details { border-bottom: 1px solid var(--steel-700); padding: .8rem 0; }
.mobile summary { font-family: var(--font-display); font-weight: 800; font-size: 1.5rem; cursor: pointer; list-style: none; }
.mobile details a { display: block; padding: .5rem 0 .5rem 1rem; color: var(--bone-dim); }
.m-top { display: block; font-family: var(--font-display); font-weight: 800; font-size: 1.5rem; padding: .8rem 0; border-bottom: 1px solid var(--steel-700); }

.drop-enter-active, .drop-leave-active { transition: opacity .18s, transform .22s var(--ease); }
.drop-enter-from, .drop-leave-to { opacity: 0; transform: translateY(-6px); }
.slide-enter-active, .slide-leave-active { transition: opacity .25s, transform .3s var(--ease); }
.slide-enter-from, .slide-leave-to { opacity: 0; transform: translateX(16px); }

@media (max-width: 1080px) {
  .primary { display: none; }
  .burger { display: grid; }
  .tools { margin-left: auto; }
}
@media (max-width: 560px) {
  .hide-sm { display: none; }
  .bar { gap: .25rem; }
  .tools { gap: 0; }
  .icon-btn { width: 38px; }
}
</style>
