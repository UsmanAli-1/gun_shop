<script setup lang="ts">
import { useCart } from '~/composables/useCart'
import { money } from '~/utils/format'
// The home page story. Each [data-dock] is a slot the 3D pistol (Gun3D) flies into as you scroll.
const cart = useCart()
// If WebGL isn't available the docks show pre-rendered images instead (class on <html>, so SSR markup never changes).
function onFail() { document.documentElement.classList.add('no-3d') }

function addGlock() {
  cart.add({ slug: 'glock-19-gen5', name: 'Glock 19 Gen5', price: 549, art: 'pistol', media: { photo: 'glockBlack' }, variant: 'Black nDLC', firearm: true })
}
</script>

<template>
  <div class="journey">
    <Gun3D @fail="onFail" />

    <!-- ① HERO -->
    <section class="hero">
      <div class="hero-bg" aria-hidden="true">
        <div class="beam" />
        <p class="ghost-type stencil">Glock 19</p>
        <div class="floor" />
      </div>
      <div class="wrap hero-grid">
        <div class="hero-copy">
          <p class="kicker">Featured: Glock 19 Gen5, optic-ready</p>
          <h1 class="stencil">Built<br />to carry</h1>
          <p class="lede">Pistols, rifles, optics, holsters and body armor. Every firearm is inspected and test-fired before it ships. Every optic is backed for life.</p>
          <div class="ctas">
            <NuxtLink to="/product/glock-19-gen5" class="btn">Shop the Glock 19 — {{ money(549) }}</NuxtLink>
            <NuxtLink to="/shop" class="btn ghost">Browse all products</NuxtLink>
          </div>
          <dl class="specs">
            <div><dt>Caliber</dt><dd>9mm</dd></div>
            <div><dt>Capacity</dt><dd>15+1</dd></div>
            <div><dt>Weight</dt><dd>21.0 oz</dd></div>
            <div><dt>Optic</dt><dd>MOS ready</dd></div>
          </dl>
        </div>
        <div class="dock dock-hero" data-dock data-rx="10" data-ry="-34" data-rz="6" data-fit="0.9" data-fit-m="0.98" data-idle="1">
          <img class="dock-fallback" src="/renders/pistol.webp" alt="" width="1200" height="900" />
        </div>
      </div>
      <a href="#parts" class="cue"><span />Scroll to strip it down</a>
    </section>

    <!-- ② EXPLODED VIEW — three docks spaced down a tall section keep the pistol pinned while it opens -->
    <section id="parts" class="parts">
      <div class="parts-sticky">
        <div class="wrap parts-copy">
          <p class="kicker">Inside the Glock 19</p>
          <h2 class="stencil">Every part,<br />inspected</h2>
          <p class="lede">Six assemblies, each checked against a gauge before the pistol is test-fired. The target goes in the box with your serial number on it.</p>
          <ol class="checks">
            <li>Slide and barrel lock-up</li>
            <li>Trigger pull weight</li>
            <li>Five-shot group at 15 yards</li>
          </ol>
        </div>
      </div>
      <div class="dock dock-p1" data-dock data-group="parts" data-rx="6" data-ry="-18" data-rz="0" data-fit="0.62" data-fit-m="0.86" data-oy-m="4" />
      <div class="dock dock-p2" data-dock data-group="parts" data-rx="14" data-ry="-34" data-rz="0" data-fit="0.42" data-fit-m="0.62" data-oy-m="7" data-explode="1" />
      <div class="dock dock-p3" data-dock data-group="parts" data-rx="10" data-ry="28" data-rz="0" data-fit="0.42" data-fit-m="0.62" data-oy-m="7" data-explode="1" />
    </section>

    <!-- ③ UNDER COVER — IWB holster -->
    <section class="chapter cover">
      <div class="wrap ch-grid">
        <figure class="photo-card tall">
          <Photo name="glockIwb" pos="64% 50%" :ratio="4 / 5" sizes="(max-width: 900px) 100vw, 40vw" />
          <figcaption><span>Alien Gear Cloak Tuck IWB</span><span>Fits the Glock 19, optic cut</span></figcaption>
        </figure>
        <div class="dock-wrap">
          <div class="dock dock-holster" data-dock data-rx="4" data-ry="-26" data-rz="-90" data-fit="0.78" data-fit-m="0.9" data-holster="iwb">
            <img class="dock-fallback" src="/renders/pistol.webp" alt="" width="1200" height="900" />
          </div>
        </div>
          <div class="ch-copy">
            <p class="kicker">Inside the waistband</p>
            <h2 class="stencil">Gone under<br />one shirt</h2>
            <p>An IWB holster pulls the grip in against your body so it doesn't print. Kydex shell, adjustable retention and cant, and a cut for your optic.</p>
            <NuxtLink to="/product/alien-gear-cloak-tuck-iwb" class="btn ghost">Shop the Cloak Tuck — {{ money(79) }}</NuxtLink>
          </div>
      </div>
    </section>

    <!-- ④ BACK POCKET -->
    <section class="chapter pocket">
      <div class="wrap ch-grid flip">
          <div class="ch-copy">
            <p class="kicker">Deep concealment</p>
            <h2 class="stencil">Fits where your<br />wallet goes</h2>
            <p>A pocket holster like the DeSantis Nemesis keeps the trigger covered and the grip upright, and the tacky shell stays in the pocket when you draw.</p>
            <NuxtLink to="/product/desantis-nemesis-pocket" class="btn ghost">Shop the Nemesis — {{ money(39) }}</NuxtLink>
          </div>
        <div class="dock-wrap">
          <div class="dock dock-pocket" data-dock data-rx="4" data-ry="24" data-rz="-90" data-fit="0.66" data-fit-m="0.8" data-holster="pocket">
            <img class="dock-fallback" src="/renders/pistol.webp" alt="" width="1200" height="900" />
          </div>
        </div>
        <figure class="photo-card tall">
          <Photo name="pocketCarry" :ratio="4 / 5" sizes="(max-width: 900px) 100vw, 40vw" />
          <figcaption><span>Back pocket carry</span><span>Trigger always covered</span></figcaption>
        </figure>
      </div>
    </section>

    <!-- ⑤ DOT ON -->
    <section class="chapter dot theme-dark">
      <div class="dot-bg" aria-hidden="true"><Photo name="handGun" sizes="100vw" pos="40% 40%" /></div>
      <div class="wrap dot-grid">
        <div class="ch-copy">
          <p class="kicker">Trijicon RMR Type 2</p>
          <h2 class="stencil">Finger straight.<br />Dot on.</h2>
          <p>Forged aluminum housing built for slide-mounted recoil, with a top-loaded battery so you never lose zero.</p>
          <NuxtLink to="/product/trijicon-rmr-type-2" class="btn">Shop dot sights</NuxtLink>
        </div>
        <div class="dock dock-dot" data-dock data-rx="16" data-ry="-118" data-rz="0" data-fit="0.85" data-fit-m="1" data-dot="1">
          <img class="dock-fallback" src="/renders/reddot.webp" alt="" width="1200" height="900" />
        </div>
      </div>
    </section>

    <!-- ⑥ LANDING: the pistol settles onto its product card -->
    <section class="chapter land">
      <div class="wrap">
        <article class="land-card">
          <div class="land-stage">
            <div class="dock dock-land" data-dock data-rx="8" data-ry="-30" data-rz="3" data-fit="0.86" data-fit-m="0.95" data-idle="0.35">
              <img class="dock-fallback" src="/renders/pistol.webp" alt="" width="1200" height="900" />
            </div>
          </div>
          <div class="land-info">
            <p class="kicker">Best seller</p>
            <h2 class="stencil">Glock 19 Gen5</h2>
            <p class="muted">9mm, 15+1, the compact that does everything. Ships to your local dealer with a signed test target.</p>
            <p class="price">{{ money(549) }}</p>
            <div class="ctas">
              <button class="btn" @click="addGlock">Add to cart</button>
              <NuxtLink to="/product/glock-19-gen5" class="btn ghost">Full details</NuxtLink>
            </div>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>

<style scoped>
.dock { position: relative; }
.dock-fallback { display: none; width: 100%; height: 100%; object-fit: contain; }

/* ① hero */
.hero { position: relative; min-height: 100svh; display: grid; align-items: center; overflow: hidden; isolation: isolate; }
.hero-bg { position: absolute; inset: 0; z-index: -1; background: radial-gradient(60% 70% at 70% 45%, var(--hero-1) 0%, var(--hero-2) 45%, var(--hero-3) 100%); }
.beam { position: absolute; right: 8%; top: -10%; width: 46%; height: 80%; background: radial-gradient(50% 60% at 50% 0%, rgba(var(--line-rgb), .14), transparent 70%); filter: blur(6px); }
.ghost-type { position: absolute; right: -2vw; top: 50%; transform: translateY(-58%); font-size: clamp(9rem, 25vw, 26rem); color: transparent; -webkit-text-stroke: 1px rgba(var(--line-rgb), .09); white-space: nowrap; user-select: none; }
.floor { position: absolute; inset: auto 0 0; height: 28%; background: linear-gradient(180deg, transparent, rgba(var(--line-rgb), .12)), repeating-linear-gradient(90deg, rgba(var(--line-rgb),.05) 0 1px, transparent 1px 64px); mask-image: linear-gradient(180deg, transparent, #000 60%); }
.hero-grid { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); align-items: center; gap: 2rem; padding-top: var(--header-h); }
.hero-copy h1 { font-size: var(--step-5); margin: .9rem 0 1.4rem; }
.hero-copy .lede { max-width: 40ch; }
.ctas { display: flex; flex-wrap: wrap; gap: .8rem; margin-top: 2rem; }
.specs { display: grid; grid-template-columns: repeat(4, auto); justify-content: start; gap: 2.2rem; margin: 2.6rem 0 0; padding-top: 1.4rem; border-top: 1px solid var(--steel-700); }
.specs dt { font-size: .8rem; color: var(--steel-400); }
.specs dd { margin: .1rem 0 0; font-family: var(--font-display); font-weight: 800; font-size: 1.5rem; }
.dock-hero { aspect-ratio: 4 / 3; width: 100%; }
.cue { position: absolute; left: 50%; bottom: 1.6rem; transform: translateX(-50%); display: grid; justify-items: center; gap: .5rem; font-size: .85rem; color: var(--steel-400); }
.cue span { width: 1px; height: 40px; background: linear-gradient(var(--fde), transparent); animation: cue 2s var(--ease) infinite; transform-origin: top; }
@keyframes cue { 0% { transform: scaleY(0); } 50% { transform: scaleY(1); } 100% { opacity: 0; } }

/* ② parts */
.parts { position: relative; height: 300vh; background: linear-gradient(180deg, var(--hero-3), var(--steel-900) 20%, var(--steel-900) 80%, var(--hero-3)); border-block: 1px solid var(--steel-700); }
.parts-sticky { position: sticky; top: 0; height: 100vh; display: grid; align-items: center; overflow: hidden; }
.parts-sticky::before { content: ''; position: absolute; inset: 0; background-image: linear-gradient(rgba(var(--line-rgb),.05) 1px, transparent 1px), linear-gradient(90deg, rgba(var(--line-rgb),.05) 1px, transparent 1px); background-size: 56px 56px; mask-image: radial-gradient(ellipse at 65% 50%, #000 20%, transparent 70%); }
.parts-copy { position: relative; }
.parts-copy > * { max-width: 30rem; }
.parts-copy h2 { font-size: var(--step-4); margin: .8rem 0 1.2rem; }
.checks { margin: 2rem 0 0; padding: 0; list-style: none; counter-reset: c; display: grid; gap: .7rem; }
.checks li { counter-increment: c; display: flex; gap: .9rem; align-items: baseline; color: var(--bone-dim); }
.checks li::before { content: counter(c, decimal-leading-zero); font-family: var(--font-display); font-weight: 800; color: var(--fde); }
.parts .dock { position: absolute; left: 38%; right: 2%; height: 60vh; margin-top: 4vh; }
.dock-p1 { top: 20vh; }
.dock-p2 { top: 120vh; }
.dock-p3 { top: 220vh; }

/* ③④ chapters */
.chapter { min-height: 100svh; display: grid; align-content: center; padding-block: clamp(4rem, 3rem + 5vw, 8rem); }
.ch-grid { display: grid; grid-template-columns: minmax(0, .85fr) minmax(0, 1fr) minmax(0, .95fr); gap: clamp(1.5rem, 4vw, 4rem); align-items: center; }
.ch-grid.flip { grid-template-columns: minmax(0, .95fr) minmax(0, 1fr) minmax(0, .85fr); }
.dock-wrap { position: relative; }
.dock-wrap::before { content: ''; position: absolute; inset: 8% 4%; border-radius: 50%; background: radial-gradient(closest-side, rgba(196,164,124,.12), transparent); }
.photo-card { position: relative; margin: 0; overflow: hidden; color: var(--bone); --bone: #E8E2D6; --steel-300: #A3ACB5; --ink-rgb: 14, 17, 21; border: 1px solid var(--steel-700); }
.photo-card.tall { aspect-ratio: 4 / 5; }
.photo-card :deep(.photo) { filter: contrast(1.08) saturate(.8); }
.photo-card::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 55%, rgba(14,17,21,.9)); }
.photo-card figcaption { position: absolute; left: 1.4rem; right: 1.4rem; bottom: 1.2rem; z-index: 1; display: grid; }
.photo-card figcaption span:first-child { font-family: var(--font-display); font-weight: 800; font-size: 1.6rem; }
.photo-card figcaption span:last-child { color: var(--steel-300); font-size: .9rem; }
.dock-holster, .dock-pocket { aspect-ratio: 3 / 4; width: 100%; }
.ch-copy h2 { font-size: clamp(2.4rem, 1.6rem + 2.6vw, 4.4rem); margin: .8rem 0 1.2rem; }
.ch-copy p:not(.kicker) { color: var(--bone-dim); margin-bottom: 1.8rem; max-width: 40ch; }

/* ⑤ dot */
.dot { position: relative; isolation: isolate; overflow: hidden; min-height: 100vh; display: grid; align-items: center; border-block: 1px solid var(--steel-700); }
.dot-bg { position: absolute; inset: 0; z-index: -1; }
.dot-bg :deep(.photo) { filter: grayscale(.6) contrast(1.15) brightness(.45); }
.dot-bg::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(14,17,21,.95) 0%, rgba(14,17,21,.7) 45%, rgba(14,17,21,.35) 100%), radial-gradient(40% 50% at 72% 50%, rgba(224, 65, 44, .14), transparent 70%); }
.dot-grid { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); align-items: center; gap: 2rem; }
.dock-dot { aspect-ratio: 1; width: 100%; }

/* ⑥ landing card */
.land { min-height: 210svh; padding-block: 0; align-content: start; }
.land > .wrap { position: sticky; top: 0; min-height: 100svh; display: grid; align-items: center; padding-top: var(--header-h); }
.land-card { display: grid; grid-template-columns: 1.3fr 1fr; border: 1px solid var(--steel-700); background: linear-gradient(135deg, var(--steel-850), var(--steel-950)); overflow: hidden; }
.land-stage { position: relative; padding: 2rem; background: radial-gradient(60% 60% at 50% 45%, var(--stage), transparent 70%); }
.dock-land { aspect-ratio: 4 / 3; width: 100%; }
.land-info { padding: clamp(2rem, 4vw, 3.5rem); display: grid; align-content: center; gap: .6rem; border-left: 1px solid var(--steel-700); }
.land-info h2 { font-size: var(--step-4); }
.price { font-family: var(--font-display); font-weight: 800; font-size: 2.6rem; margin-top: .6rem; }

@media (max-width: 900px) {
  .hero-grid { grid-template-columns: 1fr; padding-top: calc(var(--header-h) + 1rem); padding-bottom: 5rem; }
  .dock-hero { order: -1; max-width: 560px; width: 100%; margin-inline: auto; aspect-ratio: 4 / 3; }
  .ghost-type { display: none; }
  .hero-copy h1 { font-size: clamp(3.4rem, 15vw, 6rem); }
  .specs { grid-template-columns: repeat(2, auto); gap: 1.2rem 2rem; }
  .parts .dock { left: 0; right: 0; height: 46vh; }
  .dock-p1 { top: 48vh; } .dock-p2 { top: 148vh; } .dock-p3 { top: 248vh; }
  .parts-sticky { align-items: start; padding-top: calc(var(--header-h) + 1rem); }
  .parts-copy h2 { font-size: clamp(2.2rem, 9vw, 3.4rem); margin-bottom: 0; }
  .parts-copy .lede, .checks { display: none; }
  .ch-grid, .ch-grid.flip, .dot-grid, .land-card { grid-template-columns: 1fr; }
  .dock-wrap { max-width: 380px; width: 78%; justify-self: center; order: -1; }
  .cover .photo-card, .pocket .photo-card { order: 3; }
  .photo-card.tall { aspect-ratio: 4 / 3; }
  .dock-dot { max-width: 440px; justify-self: center; order: -1; }
  .land-info { border-left: 0; border-top: 1px solid var(--steel-700); }
}

</style>
