<script setup lang="ts">
useSeoMeta({ title: 'Our story' })
const steps = [
  { y: '2012', t: 'Two benches and a range bag', d: 'Our founder opens a small gunsmithing shop, fitting optics and fixing holsters that customers bought elsewhere.' },
  { y: '2015', t: 'The first holster', d: 'Tired of fitting other people\'s holsters, the shop starts stocking the best IWB and duty holsters it can find. The first batch sells out in a week.' },
  { y: '2018', t: 'Optics, tested in-house', d: 'We build a recoil rig and a drop tower and start testing every dot sight we stock against them.' },
  { y: '2022', t: 'A licensed store', d: 'The shop becomes a licensed dealer and starts selling firearms alongside the optics and holsters built for them.' },
  { y: '2026', t: 'Still testing everything', d: 'Thousands of orders a month, and every firearm is still test-fired before it ships.' },
]
</script>

<template>
  <div>
    <PageHero photo="monoHold" title="Our story" lede="How a repair bench became a store that tests everything it sells." crumb="About" />
    <section class="section">
      <ol class="wrap line">
        <li v-for="s in steps" :key="s.y">
          <span class="y stencil">{{ s.y }}</span>
          <div><h2>{{ s.t }}</h2><p>{{ s.d }}</p></div>
        </li>
      </ol>
    </section>
  </div>
</template>

<style scoped>
.line { list-style: none; margin: 0 auto; display: grid; }
.line li { display: grid; grid-template-columns: 220px 1fr; gap: 2rem; padding: 2.4rem 0; border-top: 1px solid var(--steel-700); }
.y { font-size: 4.5rem; color: var(--fde); }
h2 { font-size: var(--step-2); margin-bottom: .6rem; }
p { color: var(--bone-dim); max-width: 56ch; }
@media (max-width: 700px) { .line li { grid-template-columns: 1fr; gap: .6rem; } .y { font-size: 3rem; } }
</style>
