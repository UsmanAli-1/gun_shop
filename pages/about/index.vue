<script setup lang="ts">
useSeoMeta({ title: 'About us', description: 'Who Salaar Traders is, our story, our values, and how we serve shooters, dealers and service members.' })

const steps = [
  { y: '2012', t: 'Two benches and a range bag', d: 'Our founder opens a small gunsmithing shop, fitting optics and fixing holsters that customers bought elsewhere.' },
  { y: '2015', t: 'The first holster', d: 'Tired of fitting other people\'s holsters, the shop starts stocking the best IWB and duty holsters it can find. The first batch sells out in a week.' },
  { y: '2018', t: 'Optics, tested in-house', d: 'We build a recoil rig and a drop tower and start testing every dot sight we stock against them.' },
  { y: '2022', t: 'A licensed store', d: 'The shop becomes a licensed dealer and starts selling firearms alongside the optics and holsters built for them.' },
  { y: '2026', t: 'Still testing everything', d: 'Thousands of orders a month, and every firearm is still test-fired before it ships.' },
]
const values = [
  { t: 'Test it before you sell it', d: 'If our team hasn\'t carried it, shot it and tried to break it, it doesn\'t go on the site.' },
  { t: 'Stand behind it for life', d: 'A warranty that needs a receipt isn\'t a warranty. Ours covers any owner, forever.' },
  { t: 'Tell the truth about fit', d: 'We\'ll tell you when a holster or optic doesn\'t suit your gun, even if it costs us the sale.' },
  { t: 'Respect the law and the buyer', d: 'Every firearm goes through a licensed dealer. Every customer is treated as a responsible adult.' },
]
const programs = [
  { t: 'Military & law enforcement', d: 'Verified service members and officers get pricing and priority support on duty gear.', to: '/military', cta: 'Verify your service' },
  { t: 'Dealers', d: 'Carry our gear in your store or range. Apply for a dealer account.', to: '/dealers', cta: 'Become a dealer' },
  { t: 'Returns & warranty', d: 'Start a return or a warranty claim, or read how we handle both.', to: '/returns', cta: 'Start a return' },
]
</script>

<template>
  <div>
    <PageHero photo="teamGear" title="About us" lede="We're shooters who got tired of gear that failed on the range. So we started testing everything ourselves before it reaches you." crumb="About us" />

    <nav class="wrap jump" aria-label="On this page">
      <a href="#who">Who we are</a><a href="#story">Our story</a><a href="#values">Our values</a><a href="#programs">Programs &amp; support</a><NuxtLink to="/contact">Contact</NuxtLink>
    </nav>

    <section id="who" class="section">
      <div class="wrap split">
        <div class="prose">
          <h2>What we do</h2>
          <p>We sell pistols and rifles from manufacturers we trust, and stock the optics, holsters and mounts we trust to go with them. Every item we sell is something our team has carried, shot and abused first.</p>
          <p>Firearms are function-checked and test-fired in our shop before they ship. Optics go through recoil, drop and water testing on every production run. Holsters are fit-checked against the exact guns we list them for.</p>
          <h2>Who we serve</h2>
          <p>Everyday carriers, competitive shooters, hunters, and the service members and officers who rely on duty gear. We build for people who'd rather practice than troubleshoot.</p>
        </div>
        <figure class="fig">
          <div class="fimg"><Photo name="sniperProne" :ratio="4 / 5" sizes="(max-width: 860px) 100vw, 40vw" /></div>
          <figcaption>Every optic is box-tested at 100 yards before it leaves the line.</figcaption>
        </figure>
      </div>
    </section>

    <section id="story" class="section tint">
      <div class="wrap head"><p class="kicker">Our story</p><h2 class="stencil">From a repair bench to a store that tests everything</h2></div>
      <ol class="wrap line">
        <li v-for="s in steps" :key="s.y">
          <span class="y stencil">{{ s.y }}</span>
          <div><h3>{{ s.t }}</h3><p>{{ s.d }}</p></div>
        </li>
      </ol>
    </section>

    <section id="values" class="section">
      <div class="wrap head"><p class="kicker">Our values</p><h2 class="stencil">Four questions every product has to pass</h2></div>
      <div class="wrap"><div class="vgrid">
        <article v-for="v in values" :key="v.t" class="v">
          <svg viewBox="0 0 48 48" width="44" aria-hidden="true"><circle cx="24" cy="24" r="18" fill="none" stroke="#C4A47C" stroke-width="1.5" /><path d="M24 2v12M24 34v12M2 24h12M34 24h12" stroke="#C4A47C" stroke-width="1.5" /><circle cx="24" cy="24" r="3" fill="#E0412C" /></svg>
          <h3>{{ v.t }}</h3>
          <p>{{ v.d }}</p>
        </article>
      </div></div>
    </section>

    <section id="programs" class="section tint">
      <div class="wrap head"><p class="kicker">Programs &amp; support</p><h2 class="stencil">How we look after you</h2></div>
      <div class="wrap cards">
        <NuxtLink v-for="p in programs" :key="p.to" :to="p.to" class="card plate">
          <h3 class="stencil">{{ p.t }}</h3><p>{{ p.d }}</p><span class="go">{{ p.cta }} →</span>
        </NuxtLink>
      </div>
      <div class="wrap talk">
        <p>Questions about an order, a fit, or anything on this page?</p>
        <NuxtLink to="/contact" class="btn">Contact us</NuxtLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
section[id] { scroll-margin-top: var(--header-h); }
.jump { display: flex; flex-wrap: wrap; gap: .4rem 1.6rem; padding-block: 1.1rem; border-bottom: 1px solid var(--steel-700); font-family: var(--font-display); font-weight: 700; letter-spacing: .02em; }
.jump a { color: var(--bone-dim); }
.jump a:hover { color: var(--fde); }
.tint { background: var(--steel-900); border-block: 1px solid var(--steel-700); }
.head { margin-bottom: 2rem; }
.head h2 { font-size: var(--step-3); max-width: 22ch; }
.split { display: grid; grid-template-columns: 1.2fr 1fr; gap: clamp(2rem, 6vw, 6rem); align-items: center; }
.prose h2:first-child { margin-top: 0; }
.prose p { color: var(--bone-dim); }
.fig { margin: 0; }
.fimg { aspect-ratio: 4/5; overflow: hidden; border: 1px solid var(--steel-700); }
.fig figcaption { color: var(--steel-300); font-size: .9rem; margin-top: 1rem; }

.line { list-style: none; display: grid; }
.line li { display: grid; grid-template-columns: 220px 1fr; gap: 2rem; padding: 2rem 0; border-top: 1px solid var(--steel-700); }
.y { font-size: 4rem; color: var(--fde); }
.line h3 { font-size: var(--step-2); margin-bottom: .5rem; }
.line p { color: var(--bone-dim); max-width: 56ch; }

.vgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; }
.vgrid { background: var(--steel-700); border: 1px solid var(--steel-700); }
.v { background: var(--steel-900); padding: clamp(1.6rem, 3vw, 2.6rem); display: grid; gap: .9rem; align-content: start; }
.v h3 { font-size: var(--step-2); }
.v p { color: var(--bone-dim); max-width: 44ch; }

.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
.card { padding: 2rem; border: 1px solid var(--steel-700); min-height: 230px; display: grid; align-content: end; gap: .6rem; transition: border-color .25s; }
.card:hover { border-color: var(--fde); }
.card h3 { font-size: 2rem; }
.card p { color: var(--steel-300); }
.go { color: var(--fde); font-weight: 600; margin-top: .4rem; }
.talk { display: flex; align-items: center; justify-content: space-between; gap: 1rem 2rem; flex-wrap: wrap; margin-top: 2.5rem; padding-top: 2rem; border-top: 1px solid var(--steel-700); }
.talk p { font-size: 1.2rem; }

@media (max-width: 860px) { .split, .cards, .vgrid { grid-template-columns: 1fr; } }
@media (max-width: 700px) { .line li { grid-template-columns: 1fr; gap: .5rem; } .y { font-size: 3rem; } }
</style>
