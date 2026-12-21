<script setup lang="ts">
// Every pistol ships with a test target. This section shows one.
const shots = [[6, -4], [-5, 3], [2, 7], [-2, -6], [8, 4]]
const card = ref<SVGElement>()
let ctx: { revert: () => void } | undefined
onMounted(async () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
  gsap.registerPlugin(ScrollTrigger)
  if (!card.value) return
  ctx = gsap.context(() => {
    gsap.from('.hole', {
      scale: 0, transformOrigin: '50% 50%', duration: 0.18, stagger: 0.22, ease: 'back.out(3)',
      scrollTrigger: { trigger: card.value, start: 'top 70%' },
    })
  }, card.value)
})
onBeforeUnmount(() => ctx?.revert())

const pillars = [
  { t: 'Inspected', d: 'Every firearm is function-checked and test-fired before it leaves. The target goes in the box.' },
  { t: 'Drop-tested', d: 'Optics survive 1,000 rounds of .300 Win Mag recoil and repeated 6 ft drops onto concrete.' },
  { t: 'Holds zero', d: 'Box tests at 100 yards on every turret design. Click values are verified, not assumed.' },
  { t: 'Backed for life', d: 'If an optic or holster fails, we repair or replace it. No receipt, no registration.' },
]
</script>

<template>
  <section class="section test">
    <div class="wrap grid">
      <div>
        <p class="kicker">Why buy here</p>
        <h2 class="stencil">Proof in the box</h2>
        <dl class="pillars">
          <div v-for="p in pillars" :key="p.t">
            <dt>{{ p.t }}</dt>
            <dd>{{ p.d }}</dd>
          </div>
        </dl>
      </div>

      <figure class="target">
        <svg ref="card" viewBox="0 0 520 640" role="img" aria-label="Test target: five shots in a 1.1 inch group at 15 yards">
          <rect width="520" height="640" fill="#E8E2D6" />
          <rect x="16" y="16" width="488" height="608" fill="none" stroke="#161B21" stroke-opacity=".25" />
          <g transform="translate(260 270)">
            <circle v-for="r in [200, 160, 120, 80, 40]" :key="r" :r="r" fill="none" stroke="#161B21" stroke-opacity=".35" stroke-width="1.5" />
            <line x1="-220" x2="220" stroke="#161B21" stroke-opacity=".2" /><line y1="-220" y2="220" stroke="#161B21" stroke-opacity=".2" />
            <circle r="12" fill="#161B21" />
            <g v-for="(s, i) in shots" :key="i" class="hole" :transform="`translate(${s[0] * 2.4} ${s[1] * 2.4})`">
              <circle r="7" fill="#12161B" /><circle r="9.5" fill="none" stroke="#12161B" stroke-opacity=".35" stroke-width="2" />
            </g>
          </g>
          <g font-family="Archivo, sans-serif" fill="#161B21">
            <text x="40" y="530" font-size="15" opacity=".6">Model</text><text x="40" y="556" font-size="20" font-weight="600">Vale 9 Compact</text>
            <text x="230" y="530" font-size="15" opacity=".6">Distance</text><text x="230" y="556" font-size="20" font-weight="600">15 yd</text>
            <text x="360" y="530" font-size="15" opacity=".6">Group</text><text x="360" y="556" font-size="20" font-weight="600">1.1 in</text>
            <text x="40" y="596" font-size="15" opacity=".6">Ammunition: 124 gr FMJ</text><text x="360" y="596" font-size="15" opacity=".6">Inspector: R.K.</text>
          </g>
          <text x="470" y="60" text-anchor="end" font-family="Big Shoulders Stencil Display, sans-serif" font-weight="900" font-size="34" fill="#E0412C" opacity=".85" transform="rotate(-6 470 60)">PASSED</text>
        </svg>
        <figcaption class="muted">A real-format test target. Yours ships with the serial number on it.</figcaption>
      </figure>
    </div>
  </section>
</template>

<style scoped>
.test { border-block: 1px solid var(--steel-700); background: var(--steel-850); }
.grid { display: grid; grid-template-columns: 1.1fr .9fr; gap: clamp(2rem, 5vw, 6rem); align-items: center; }
h2 { font-size: var(--step-5); margin: .8rem 0 2.5rem; }
.pillars { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem 2.5rem; margin: 0; }
.pillars div { border-top: 1px solid var(--steel-600); padding-top: 1rem; }
dt { font-family: var(--font-display); font-weight: 800; font-size: 1.6rem; }
dd { margin: .4rem 0 0; color: var(--steel-300); font-size: .95rem; }
.target { margin: 0; transform: rotate(2deg); }
.target svg { width: 100%; box-shadow: 0 30px 60px -20px rgba(0, 0, 0, .6); }
.target figcaption { margin-top: 1.2rem; font-size: .88rem; transform: rotate(-2deg); }
@media (max-width: 900px) { .grid { grid-template-columns: 1fr; } .target { max-width: 460px; } }
@media (max-width: 560px) { .pillars { grid-template-columns: 1fr; } }
</style>
