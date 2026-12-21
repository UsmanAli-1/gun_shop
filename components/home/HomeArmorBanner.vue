<template>
  <section class="armor">
    <div class="bg" aria-hidden="true"><Photo name="vestPouches" sizes="100vw" pos="50% 40%" /></div>
    <div class="wrap grid">
      <div class="copy">
        <p class="kicker">New category</p>
        <h2 class="stencil">Armor that<br />moves with you</h2>
        <p class="lede">Standalone Level III+ plates under 5 lb, low-profile carriers and high-cut helmets. Every plate ships with its test certificate.</p>
        <div class="ctas">
          <NuxtLink to="/shop?category=armor" class="btn">Shop body armor</NuxtLink>
          <NuxtLink to="/product/bastion-l3-plate" class="btn ghost">See the Bastion plate</NuxtLink>
        </div>
      </div>
      <div class="plate-card">
        <img src="/renders/plate.webp" alt="Bastion Level III+ rifle plate" width="1200" height="900" loading="lazy" decoding="async" />
        <dl>
          <div><dt>Protection</dt><dd>III+ standalone</dd></div>
          <div><dt>Weight</dt><dd>4.9 lb</dd></div>
          <div><dt>Size</dt><dd>10 x 12 in</dd></div>
        </dl>
      </div>
    </div>
  </section>
</template>

<style scoped>
.armor { position: relative; isolation: isolate; overflow: hidden; border-block: 1px solid var(--steel-700); }
.bg { position: absolute; inset: 0; z-index: -1; }
.bg :deep(.photo) { filter: grayscale(.3) contrast(1.15) brightness(.5); }
.bg::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(14,17,21,.96) 0%, rgba(14,17,21,.75) 50%, rgba(14,17,21,.35) 100%); }
.grid { display: grid; grid-template-columns: 1.1fr .9fr; gap: 3rem; align-items: center; padding-block: clamp(5rem, 4rem + 5vw, 9rem); }
h2 { font-size: var(--step-5); margin: .9rem 0 1.3rem; }
.ctas { display: flex; flex-wrap: wrap; gap: .8rem; margin-top: 2rem; }
.plate-card { background: rgba(14,17,21,.6); border: 1px solid var(--steel-600); backdrop-filter: blur(10px); padding: 1.2rem; }
.plate-card img { width: 100%; height: auto; }
dl { display: grid; grid-template-columns: repeat(3, 1fr); margin: .6rem 0 0; border-top: 1px solid var(--steel-700); }
dl div { padding: .9rem .4rem 0; }
dt { font-size: .78rem; color: var(--steel-400); }
dd { margin: 0; font-family: var(--font-display); font-weight: 800; font-size: 1.25rem; }
@media (max-width: 860px) { .grid { grid-template-columns: 1fr; } }
</style>
