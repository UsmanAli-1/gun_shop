<script setup lang="ts">
import type { PhotoKey } from '~/utils/media'
const tiles: { slug: string; name: string; note: string; photo: PhotoKey; pos?: string; size?: string; count: string }[] = [
  { slug: 'handguns', name: 'Handguns', note: 'Carry, duty and backcountry pistols', photo: 'pistolGray', size: 'xl', count: '4 models' },
  { slug: 'rifles', name: 'Rifles', note: 'Carbines, SBRs and precision bolt guns', photo: 'rifleLog', size: 'wide', count: '3 models' },
  { slug: 'armor', name: 'Body armor', note: 'Plates, carriers, helmets', photo: 'soldierVest', pos: '50% 30%', count: '4 products' },
  { slug: 'holsters', name: 'Holsters', note: 'IWB, pocket and duty', photo: 'holsterGun', count: '3 holsters' },
  { slug: 'lpvo', name: 'Optics', note: 'Dots, LPVOs, prisms, scopes', photo: 'rifleScopeClose', size: 'wide', count: '12 optics' },
  { slug: 'riflescopes', name: 'Long range', note: 'FFP precision scopes', photo: 'sniperProne', count: '2 scopes' },
  { slug: 'gear', name: 'Range gear', note: 'Mags and ammunition', photo: 'pistolAmmo', count: '2 products' },
]
</script>

<template>
  <section class="section cats">
    <div class="wrap">
      <div class="section-head">
        <div>
          <p class="kicker">Shop by category</p>
          <h2>Build your loadout</h2>
        </div>
        <NuxtLink to="/shop" class="btn ghost">Shop all</NuxtLink>
      </div>
      <div class="grid">
        <NuxtLink v-for="t in tiles" :key="t.slug" :to="`/shop?category=${t.slug === 'lpvo' ? 'dot-sights,lpvo,prism-scopes' : t.slug}`" class="tile theme-dark" :class="t.size">
          <Photo :name="t.photo" :pos="t.pos" :sizes="t.size === 'xl' ? '(max-width: 960px) 100vw, 50vw' : '(max-width: 960px) 50vw, 25vw'" />
          <span class="shade" aria-hidden="true" />
          <span class="frame" aria-hidden="true"><i /><i /><i /><i /></span>
          <div class="txt">
            <span class="count">{{ t.count }}</span>
            <h3 class="stencil">{{ t.name }}</h3>
            <p>{{ t.note }}</p>
          </div>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: repeat(4, 1fr); grid-auto-rows: clamp(220px, 22vw, 320px); gap: 1rem; }
.tile { position: relative; isolation: isolate; overflow: hidden; display: grid; align-items: end; padding: 1.5rem; border: 1px solid var(--steel-700); }
.tile.xl { grid-column: span 2; grid-row: span 2; }
.tile.wide { grid-column: span 2; }
.tile :deep(.photo) { position: absolute; inset: 0; z-index: -2; filter: grayscale(.25) contrast(1.1) brightness(.78); transition: transform 1.1s var(--ease), filter .6s; }
.tile:hover :deep(.photo) { transform: scale(1.06); filter: grayscale(0) contrast(1.1) brightness(.85); }
.shade { position: absolute; inset: 0; z-index: -1; background: linear-gradient(180deg, rgba(14,17,21,.1) 20%, rgba(14,17,21,.92)); }
/* corner brackets: a sight picture around the tile on hover */
.frame i { position: absolute; width: 22px; height: 22px; border-color: var(--fde); border-style: solid; opacity: 0; transition: opacity .3s, transform .4s var(--ease); }
.frame i:nth-child(1) { top: 14px; left: 14px; border-width: 2px 0 0 2px; transform: translate(6px, 6px); }
.frame i:nth-child(2) { top: 14px; right: 14px; border-width: 2px 2px 0 0; transform: translate(-6px, 6px); }
.frame i:nth-child(3) { bottom: 14px; left: 14px; border-width: 0 0 2px 2px; transform: translate(6px, -6px); }
.frame i:nth-child(4) { bottom: 14px; right: 14px; border-width: 0 2px 2px 0; transform: translate(-6px, -6px); }
.tile:hover .frame i, .tile:focus-visible .frame i { opacity: 1; transform: none; }
.count { font-size: .8rem; color: var(--fde); }
h3 { font-size: clamp(2rem, 1.4rem + 1.8vw, 3.2rem); margin-top: .2rem; }
.xl h3 { font-size: clamp(3rem, 2rem + 4vw, 6.5rem); }
.txt p { color: var(--bone-dim); font-size: .92rem; margin-top: .3rem; }
@media (max-width: 960px) { .grid { grid-template-columns: 1fr 1fr; grid-auto-rows: 240px; } .tile.xl { grid-row: span 1; } }
@media (max-width: 560px) { .grid { grid-template-columns: 1fr; } .tile.xl, .tile.wide { grid-column: span 1; } }
</style>
