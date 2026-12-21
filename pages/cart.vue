<script setup lang="ts">
import { useCart } from '~/composables/useCart'
import { money } from '~/utils/format'
const cart = useCart()
const { brand } = useAppConfig()
const shipping = computed(() => (cart.subtotal.value >= brand.freeShippingOver || !cart.subtotal.value ? 0 : 12))
useSeoMeta({ title: 'Cart', robots: 'noindex' })
</script>

<template>
  <div class="wrap page">
    <h1 class="stencil">Your cart</h1>
    <div v-if="!cart.lines.value.length" class="empty">
      <p class="lede">Your cart is empty. Start with a pistol, a dot sight or a holster.</p>
      <NuxtLink to="/shop" class="btn">Shop all products</NuxtLink>
    </div>
    <div v-else class="grid">
      <table class="lines">
        <thead><tr><th>Product</th><th>Quantity</th><th class="r">Total</th></tr></thead>
        <tbody>
          <tr v-for="l in cart.lines.value" :key="l.slug + (l.variant || '')">
            <td>
              <div class="prod">
                <NuxtLink :to="`/product/${l.slug}`" class="thumb"><ProductMedia :media="l.media" :alt="l.name" sizes="120px" /></NuxtLink>
                <div><NuxtLink :to="`/product/${l.slug}`" class="name">{{ l.name }}</NuxtLink><small v-if="l.variant" class="muted">{{ l.variant }}</small><small class="muted">{{ money(l.price) }} each</small></div>
              </div>
            </td>
            <td>
              <div class="qty">
                <button aria-label="Decrease" @click="cart.setQty(l, l.qty - 1)">−</button><span>{{ l.qty }}</span><button aria-label="Increase" @click="cart.setQty(l, l.qty + 1)">+</button>
              </div>
              <button class="rm" @click="cart.remove(l)">Remove</button>
            </td>
            <td class="r"><strong>{{ money(l.price * l.qty) }}</strong></td>
          </tr>
        </tbody>
      </table>
      <aside class="summary">
        <h2>Order summary</h2>
        <dl>
          <div><dt>Subtotal</dt><dd>{{ money(cart.subtotal.value) }}</dd></div>
          <div><dt>Shipping</dt><dd>{{ shipping ? money(shipping) : 'Free' }}</dd></div>
          <div><dt>Tax</dt><dd>Calculated at checkout</dd></div>
          <div class="total"><dt>Total</dt><dd>{{ money(cart.subtotal.value + shipping) }}</dd></div>
        </dl>
        <p v-if="cart.hasFirearm.value" class="notice">{{ brand.firearmNotice }}</p>
        <NuxtLink to="/checkout" class="btn block">Check out</NuxtLink>
        <NuxtLink to="/shop" class="cont link-u">Continue shopping</NuxtLink>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.page { padding-top: calc(var(--header-h) + 3rem); padding-bottom: 6rem; }
h1 { font-size: var(--step-5); margin-bottom: 2.5rem; }
.empty { display: grid; gap: 1.5rem; justify-items: start; }
.grid { display: grid; grid-template-columns: 1fr 380px; gap: 3rem; align-items: start; }
table { width: 100%; border-collapse: collapse; }
th { text-align: left; font-weight: 500; font-size: .88rem; color: var(--steel-400); padding-bottom: .8rem; border-bottom: 1px solid var(--steel-700); }
td { padding: 1.2rem 0; border-bottom: 1px solid var(--steel-700); vertical-align: middle; }
.r { text-align: right; }
.prod { display: flex; gap: 1rem; align-items: center; }
.prod > div { display: grid; }
.thumb { width: 110px; aspect-ratio: 4/3; background: var(--steel-850); border: 1px solid var(--steel-700); display: block; overflow: hidden; }
.name { font-weight: 600; }
.qty { display: inline-flex; align-items: center; border: 1px solid var(--steel-700); }
.qty button { width: 36px; height: 36px; background: none; border: 0; }
.qty span { min-width: 30px; text-align: center; }
.rm { display: block; margin-top: .4rem; background: none; border: 0; padding: 0; font-size: .82rem; color: var(--steel-400); text-decoration: underline; }
.summary { position: sticky; top: calc(var(--header-h) + 1.5rem); padding: 1.6rem; background: var(--steel-850); border: 1px solid var(--steel-700); display: grid; gap: 1rem; }
.summary h2 { font-size: 1.8rem; }
dl { margin: 0; }
dl div { display: flex; justify-content: space-between; padding: .55rem 0; }
dt { color: var(--steel-300); }
dd { margin: 0; }
.total { border-top: 1px solid var(--steel-700); margin-top: .4rem; padding-top: 1rem !important; font-size: 1.2rem; font-weight: 600; }
.total dt { color: var(--bone); }
.notice { font-size: .85rem; color: var(--steel-300); padding: .7rem .9rem; border-left: 2px solid var(--fde); background: var(--steel-800); }
.cont { justify-self: center; font-size: .9rem; color: var(--bone-dim); }
@media (max-width: 900px) { .grid { grid-template-columns: 1fr; } .summary { position: static; } thead { display: none; } }
</style>
