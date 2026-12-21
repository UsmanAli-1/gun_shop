<script setup lang="ts">
import { useCart } from '~/composables/useCart'
import { money } from '~/utils/format'
const cart = useCart()
const { brand } = useAppConfig()
const remaining = computed(() => Math.max(0, brand.freeShippingOver - cart.subtotal.value))
const progress = computed(() => Math.min(100, (cart.subtotal.value / brand.freeShippingOver) * 100))
const route = useRoute()
watch(() => route.fullPath, () => (cart.open.value = false))
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="cart.open.value" class="scrim" @click="cart.open.value = false" />
    </Transition>
    <Transition name="panel">
      <aside v-if="cart.open.value" class="drawer" role="dialog" aria-modal="true" aria-label="Cart" @keydown.esc="cart.open.value = false">
        <header>
          <h2>Cart <span class="muted">({{ cart.count.value }})</span></h2>
          <button class="x" aria-label="Close cart" @click="cart.open.value = false">
            <svg width="18" height="18" viewBox="0 0 18 18"><path d="M2 2l14 14M16 2L2 16" stroke="currentColor" stroke-width="1.8" /></svg>
          </button>
        </header>

        <div v-if="cart.lines.value.length" class="ship">
          <p v-if="remaining > 0">Add <strong>{{ money(remaining) }}</strong> for free shipping</p>
          <p v-else>Your order ships free</p>
          <div class="meter"><span :style="{ width: progress + '%' }" /></div>
        </div>

        <div v-if="!cart.lines.value.length" class="empty">
          <svg viewBox="0 0 120 120" width="96" aria-hidden="true"><circle cx="60" cy="60" r="44" fill="none" stroke="#3A4450" stroke-width="2" /><path d="M60 8v30M60 82v30M8 60h30M82 60h30" stroke="#3A4450" stroke-width="2" /></svg>
          <p>Nothing in your cart yet.</p>
          <NuxtLink to="/shop" class="btn">Shop all products</NuxtLink>
        </div>

        <ul v-else class="lines">
          <li v-for="l in cart.lines.value" :key="l.slug + (l.variant || '')">
            <NuxtLink :to="`/product/${l.slug}`" class="thumb"><ProductMedia :media="l.media" :alt="l.name" sizes="90px" /></NuxtLink>
            <div class="info">
              <NuxtLink :to="`/product/${l.slug}`" class="name">{{ l.name }}</NuxtLink>
              <small v-if="l.variant" class="muted">{{ l.variant }}</small>
              <div class="qty">
                <button aria-label="Decrease" @click="cart.setQty(l, l.qty - 1)">−</button>
                <span>{{ l.qty }}</span>
                <button aria-label="Increase" @click="cart.setQty(l, l.qty + 1)">+</button>
              </div>
            </div>
            <div class="right">
              <strong>{{ money(l.price * l.qty) }}</strong>
              <button class="rm" @click="cart.remove(l)">Remove</button>
            </div>
          </li>
        </ul>

        <footer v-if="cart.lines.value.length">
          <p v-if="cart.hasFirearm.value" class="notice">{{ brand.firearmNotice }}</p>
          <div class="sub"><span>Subtotal</span><strong>{{ money(cart.subtotal.value) }}</strong></div>
          <NuxtLink to="/checkout" class="btn block">Check out</NuxtLink>
          <NuxtLink to="/cart" class="view link-u">View full cart</NuxtLink>
        </footer>
      </aside>
    </Transition>
  </Teleport>
</template>

<style scoped>
.scrim { position: fixed; inset: 0; z-index: 90; background: rgba(8, 10, 12, .6); backdrop-filter: blur(2px); }
.drawer { position: fixed; inset: 0 0 0 auto; z-index: 91; width: min(440px, 100vw); background: var(--steel-850); border-left: 1px solid var(--steel-700); display: flex; flex-direction: column; }
header { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--steel-700); }
h2 { font-size: 2rem; }
.x { width: 40px; height: 40px; display: grid; place-items: center; background: none; border: 1px solid var(--steel-700); }
.x:hover { border-color: var(--bone); }
.ship { padding: 1rem 1.5rem; border-bottom: 1px solid var(--steel-700); font-size: .92rem; }
.meter { height: 3px; background: var(--steel-700); margin-top: .6rem; }
.meter span { display: block; height: 100%; background: var(--fde); transition: width .4s var(--ease); }
.empty { flex: 1; display: grid; place-items: center; align-content: center; gap: 1.25rem; padding: 2rem; text-align: center; color: var(--steel-300); }
.lines { list-style: none; margin: 0; padding: 0 1.5rem; flex: 1; overflow-y: auto; }
.lines li { display: grid; grid-template-columns: 84px 1fr auto; gap: 1rem; padding: 1.2rem 0; border-bottom: 1px solid var(--steel-700); }
.thumb { aspect-ratio: 4/3; overflow: hidden; display: block; }
.info { display: grid; align-content: start; gap: .2rem; }
.name { font-weight: 600; line-height: 1.3; }
.qty { display: inline-flex; align-items: center; margin-top: .4rem; border: 1px solid var(--steel-700); width: max-content; }
.qty button { width: 32px; height: 32px; background: none; border: 0; }
.qty button:hover { background: var(--steel-700); }
.qty span { min-width: 28px; text-align: center; font-size: .92rem; }
.right { display: grid; justify-items: end; align-content: space-between; }
.rm { background: none; border: 0; font-size: .82rem; color: var(--steel-400); text-decoration: underline; padding: 0; }
.rm:hover { color: var(--bone); }
footer { padding: 1.25rem 1.5rem 1.5rem; border-top: 1px solid var(--steel-700); display: grid; gap: .9rem; }
.notice { font-size: .82rem; color: var(--steel-300); padding: .7rem .8rem; border-left: 2px solid var(--fde); background: var(--steel-800); }
.sub { display: flex; justify-content: space-between; font-size: 1.1rem; }
.view { justify-self: center; font-size: .9rem; color: var(--bone-dim); }
.fade-enter-active, .fade-leave-active { transition: opacity .25s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.panel-enter-active, .panel-leave-active { transition: transform .35s var(--ease); }
.panel-enter-from, .panel-leave-to { transform: translateX(100%); }
</style>
