<script setup lang="ts">
import { money } from '~/utils/format'
const { brand } = useAppConfig()
const year = new Date().getFullYear()
const cols = [
  { title: 'Shop', links: [
    ['Handguns', '/shop?category=handguns'], ['Rifles', '/shop?category=rifles'], ['Dot sights', '/shop?category=dot-sights'],
    ['Low power variables', '/shop?category=lpvo'], ['Prism scopes', '/shop?category=prism-scopes'], ['Riflescopes', '/shop?category=riflescopes'],
    ['Holsters', '/shop?category=holsters'], ['Body armor', '/shop?category=armor'], ['Open box', '/open-box'],
  ] },
  { title: 'Support', links: [['Contact us', '/contact'], ['Start a return', '/returns'], ['Warranty claim', '/warranty'], ['Shipping details', '/policies/shipping'], ['Return policy', '/policies/returns'], ['Warranty policy', '/policies/warranty']] },
  { title: 'Company', links: [['Our company', '/about'], ['Our story', '/about/story'], ['Our values', '/about/values'], ['Field notes', '/blog'], ['Dealers', '/dealers'], ['Military & LE', '/military']] },
  { title: 'Legal', links: [['Terms of use', '/policies/terms'], ['Privacy policy', '/policies/privacy'], ['Prop 65', '/policies/prop-65']] },
]
</script>

<template>
  <footer class="ftr theme-dark">
    <div class="pledge wrap">
      <div><strong>Lifetime warranty</strong><span>On every optic and holster, no receipt needed.</span></div>
      <div><strong>Free shipping over {{ money(brand.freeShippingOver) }}</strong><span>Firearms ship to your local dealer.</span></div>
      <div><strong>Military & LE pricing</strong><span>Verified service members save on every order.</span></div>
      <div><strong>30-day returns</strong><span>Not right for you? Send it back.</span></div>
    </div>

    <div class="main wrap">
      <div class="brandcol">
        <LogoMark />
        <p class="tag">{{ brand.tagline }}</p>
        <p class="contact"><a :href="`mailto:${brand.email}`" class="link-u">{{ brand.email }}</a><br />{{ brand.phone }}<br />{{ brand.hours }}</p>
        <div class="socials">
          <a v-for="s in brand.socials" :key="s.label" :href="s.href" target="_blank" rel="noopener" class="link-u">{{ s.label }}</a>
        </div>
      </div>
      <nav v-for="c in cols" :key="c.title" :aria-label="c.title">
        <p class="h">{{ c.title }}</p>
        <NuxtLink v-for="[label, to] in c.links" :key="to" :to="to">{{ label }}</NuxtLink>
      </nav>
    </div>

    <div class="base wrap">
      <p>© {{ year }} {{ brand.name }}. All rights reserved.</p>
      <p class="muted">{{ brand.firearmNotice }}</p>
    </div>
    <p class="giant stencil" aria-hidden="true">{{ brand.short }}</p>
  </footer>
</template>

<style scoped>
.ftr { background: var(--steel-950); border-top: 1px solid var(--steel-700); overflow: hidden; position: relative; }
.pledge { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2rem; padding-block: 2.5rem; border-bottom: 1px solid var(--steel-700); }
.pledge strong { display: block; font-family: var(--font-display); font-size: 1.35rem; }
.pledge span { color: var(--steel-300); font-size: .92rem; }
.main { display: grid; grid-template-columns: 1.6fr repeat(4, 1fr); gap: 2rem; padding-block: 4rem 3rem; }
.tag { margin-top: 1rem; font-family: var(--font-display); font-size: 1.5rem; font-weight: 700; color: var(--bone-dim); }
.contact { margin-top: 1rem; color: var(--steel-300); font-size: .92rem; }
.socials { display: flex; gap: 1.25rem; margin-top: 1.25rem; font-size: .92rem; }
nav { display: grid; align-content: start; gap: .55rem; }
nav .h { font-family: var(--font-display); font-weight: 700; color: var(--fde); font-size: 1.1rem; margin-bottom: .3rem; }
nav a { color: var(--bone-dim); font-size: .95rem; }
nav a:hover { color: var(--bone); }
.base { display: flex; justify-content: space-between; gap: 2rem; padding-block: 1.5rem; border-top: 1px solid var(--steel-700); font-size: .85rem; }
.base .muted { max-width: 60ch; text-align: right; }
.giant { font-size: clamp(6rem, 24vw, 22rem); color: transparent; -webkit-text-stroke: 1px var(--steel-700); text-align: center; margin: -1rem 0 -4.5vw; line-height: .8; user-select: none; }
@media (max-width: 960px) {
  .pledge { grid-template-columns: 1fr 1fr; }
  .main { grid-template-columns: 1fr 1fr; }
  .brandcol { grid-column: 1 / -1; }
  .base { flex-direction: column; }
  .base .muted { text-align: left; }
}
</style>
