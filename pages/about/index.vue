<script setup lang="ts">
useSeoMeta({ title: 'Our company', description: 'Who we are, how we test, and why we back our gear for life.' })
</script>

<template>
  <div>
    <PageHero photo="teamGear" title="Our company" lede="We're shooters who got tired of gear that failed on the range. So we started testing everything ourselves before it reaches you." crumb="About" />

    <section class="section">
      <div class="wrap split">
        <div class="prose">
          <h2>What we do</h2>
          <p>We sell pistols and rifles from manufacturers we trust, and we design our own optics, holsters and mounts to go with them. Every item we sell is something our team has carried, shot and abused first.</p>
          <p>Firearms are function-checked and test-fired in our shop before they ship. Optics go through recoil, drop and water testing on every production run. Holsters are fit-checked against the exact guns we list them for.</p>
          <h2>Who we serve</h2>
          <p>Everyday carriers, competitive shooters, hunters, and the service members and officers who rely on duty gear. We build for people who'd rather practice than troubleshoot.</p>
        </div>
        <figure class="fig">
          <div class="fimg"><Photo name="sniperProne" :ratio="4 / 5" sizes="(max-width: 860px) 100vw, 40vw" /></div>
          <figcaption>Every Crestline scope is box-tested at 100 yards before it leaves the line.</figcaption>
        </figure>
      </div>
    </section>

    <section class="section links">
      <div class="wrap cards">
        <NuxtLink to="/about/story" class="card plate"><h3 class="stencil">Our story</h3><p>From a two-bench gunsmithing shop to a national store.</p></NuxtLink>
        <NuxtLink to="/about/values" class="card plate"><h3 class="stencil">Our values</h3><p>The four rules every product decision goes through.</p></NuxtLink>
        <NuxtLink to="/dealers" class="card plate"><h3 class="stencil">Dealers</h3><p>Carry our gear in your store or range.</p></NuxtLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.split { display: grid; grid-template-columns: 1.2fr 1fr; gap: clamp(2rem, 6vw, 6rem); align-items: center; }
.prose h2:first-child { margin-top: 0; }
.prose p { color: var(--bone-dim); }
.fig { margin: 0; }
.fimg { aspect-ratio: 4/5; overflow: hidden; border: 1px solid var(--steel-700); }
.fig figcaption { color: var(--steel-300); font-size: .9rem; margin-top: 1rem; }
.links { padding-top: 0; }
.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
.card { padding: 2rem; border: 1px solid var(--steel-700); min-height: 220px; display: grid; align-content: end; gap: .6rem; transition: border-color .25s; }
.card:hover { border-color: var(--fde); }
.card h3 { font-size: 2.6rem; }
.card p { color: var(--steel-300); }
@media (max-width: 860px) { .split, .cards { grid-template-columns: 1fr; } }
</style>
