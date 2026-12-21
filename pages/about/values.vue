<script setup lang="ts">
useSeoMeta({ title: 'Our values' })
const values = [
  { t: 'Test it before you sell it', d: 'If our team hasn\'t carried it, shot it and tried to break it, it doesn\'t go on the site.' },
  { t: 'Stand behind it for life', d: 'A warranty that needs a receipt isn\'t a warranty. Ours covers any owner, forever.' },
  { t: 'Tell the truth about fit', d: 'We\'ll tell you when a holster or optic doesn\'t suit your gun, even if it costs us the sale.' },
  { t: 'Respect the law and the buyer', d: 'Every firearm goes through a licensed dealer. Every customer is treated as a responsible adult.' },
]
</script>

<template>
  <div>
    <PageHero photo="camoRifle" title="Our values" lede="The four questions every product has to pass before we put our name on it." crumb="About" />
    <section class="section">
      <div class="wrap grid">
        <article v-for="v in values" :key="v.t" class="v">
          <svg viewBox="0 0 48 48" width="44" aria-hidden="true"><circle cx="24" cy="24" r="18" fill="none" stroke="#C4A47C" stroke-width="1.5" /><path d="M24 2v12M24 34v12M2 24h12M34 24h12" stroke="#C4A47C" stroke-width="1.5" /><circle cx="24" cy="24" r="3" fill="#E0412C" /></svg>
          <h2>{{ v.t }}</h2>
          <p>{{ v.d }}</p>
        </article>
      </div>
    </section>
  </div>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; background: var(--steel-700); border: 1px solid var(--steel-700); }
.v { background: var(--steel-900); padding: clamp(1.8rem, 3vw, 3rem); display: grid; gap: 1rem; align-content: start; }
h2 { font-size: var(--step-3); }
p { color: var(--bone-dim); max-width: 44ch; }
@media (max-width: 760px) { .grid { grid-template-columns: 1fr; } }
</style>
