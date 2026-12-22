<template>
  <section class="banner plate theme-dark">
    <div class="photo-bg" aria-hidden="true"><Photo name="teamGear" sizes="100vw" pos="50% 35%" /></div>
    <svg class="bg" viewBox="0 0 1600 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="none" stroke="#E8E2D6" stroke-opacity=".07">
        <circle v-for="r in [80, 160, 240, 320, 400, 480]" :key="r" cx="1230" cy="300" :r="r" />
      </g>
      <g stroke="#C4A47C" stroke-opacity=".35" stroke-width="1.5">
        <line x1="1230" y1="0" x2="1230" y2="600" /><line x1="700" y1="300" x2="1600" y2="300" />
        <line v-for="i in 9" :key="'h'+i" :x1="1230 - 8" :x2="1230 + 8" :y1="300 + i * 30" :y2="300 + i * 30" />
        <line v-for="i in 12" :key="'w'+i" :y1="300 - 8" :y2="300 + 8" :x1="1230 + i * 30" :x2="1230 + i * 30" />
        <line v-for="i in 12" :key="'w2'+i" :y1="300 - 8" :y2="300 + 8" :x1="1230 - i * 30" :x2="1230 - i * 30" />
      </g>
      <circle cx="1230" cy="300" r="5" fill="#E0412C" />
    </svg>
    <div class="wrap inner">
      <p class="kicker">Military, law enforcement and first responders</p>
      <h2 class="stencil">You served.<br />You save.</h2>
      <p class="lede">Verify once and get program pricing on every order, plus agency quotes for duty optics and holsters.</p>
      <div class="ctas">
        <NuxtLink to="/military" class="btn">Verify your service</NuxtLink>
        <NuxtLink to="/dealers" class="btn ghost">Become a dealer</NuxtLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.banner { border-block: 1px solid var(--steel-700); }
.bg { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; }
.photo-bg { position: absolute; inset: 0; z-index: -2; }
.photo-bg :deep(.photo) { filter: grayscale(.5) contrast(1.15) brightness(.42); }
.photo-bg::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(14,17,21,.95), rgba(14,17,21,.55) 60%, rgba(14,17,21,.3)); }
.inner { padding-block: clamp(5rem, 4rem + 5vw, 9rem); }
h2 { font-size: var(--step-5); margin: 1rem 0 1.4rem; }
.ctas { display: flex; flex-wrap: wrap; gap: .8rem; margin-top: 2rem; }
</style>
