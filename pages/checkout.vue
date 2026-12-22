<script setup lang="ts">
import { useCart } from '~/composables/useCart'
import { apiFetch } from '~/composables/useApi'
import { money } from '~/utils/format'
const cart = useCart()
const { brand } = useAppConfig()
useSeoMeta({ title: 'Checkout', robots: 'noindex' })

const form = reactive({ email: '', first: '', last: '', address: '', city: '', region: '', postal: '', phone: '', dealer: '', payment: 'card' })
const dealers = ['Range & Rifle Supply, 4.2 mi', 'Northside Firearms, 6.8 mi', 'Lakeshore Outdoor, 11.5 mi']
const shipping = computed(() => (cart.subtotal.value >= brand.freeShippingOver ? 0 : 12))
const placing = ref(false)
const order = ref<{ number: string } | null>(null)
const err = ref('')

async function place() {
  err.value = ''
  if (cart.hasFirearm.value && !form.dealer) { err.value = 'Choose a dealer to receive your firearm.'; return }
  placing.value = true
  try {
    const res = await apiFetch<{ data: { number: string } }>('/orders', {
      method: 'POST',
      body: { items: cart.lines.value.map((l) => ({ slug: l.slug, qty: l.qty, variant: l.variant })), customer: form },
    })
    order.value = res.data
    cart.clear()
    window.scrollTo({ top: 0 })
  } catch (e: any) {
    err.value = e?.data?.statusMessage || 'We could not place the order. Check the form and try again.'
  } finally {
    placing.value = false
  }
}
</script>

<template>
  <div class="wrap page">
    <div v-if="order" class="done">
      <svg viewBox="0 0 120 120" width="110" aria-hidden="true"><circle cx="60" cy="60" r="46" fill="none" stroke="#C4A47C" stroke-width="2" /><path d="M60 6v24M60 90v24M6 60h24M90 60h24" stroke="#C4A47C" stroke-width="2" /><circle cx="60" cy="60" r="6" fill="#E0412C" /></svg>
      <h1 class="stencil">Order placed</h1>
      <p class="lede">Order {{ order.number }} is confirmed. We've emailed a receipt to {{ form.email }}.</p>
      <NuxtLink to="/shop" class="btn">Keep shopping</NuxtLink>
    </div>

    <template v-else>
      <h1 class="stencil">Checkout</h1>
      <div v-if="!cart.lines.value.length" class="empty">
        <p class="lede">Your cart is empty.</p>
        <NuxtLink to="/shop" class="btn">Shop all products</NuxtLink>
      </div>
      <form v-else class="grid" @submit.prevent="place">
        <div class="steps">
          <fieldset>
            <legend>Contact</legend>
            <div class="field"><label for="email">Email</label><input id="email" v-model="form.email" type="email" required autocomplete="email" /></div>
          </fieldset>
          <fieldset>
            <legend>Shipping address</legend>
            <div class="row2">
              <div class="field"><label for="first">First name</label><input id="first" v-model="form.first" required autocomplete="given-name" /></div>
              <div class="field"><label for="last">Last name</label><input id="last" v-model="form.last" required autocomplete="family-name" /></div>
            </div>
            <div class="field"><label for="address">Address</label><input id="address" v-model="form.address" required autocomplete="street-address" /></div>
            <div class="row3">
              <div class="field"><label for="city">City</label><input id="city" v-model="form.city" required autocomplete="address-level2" /></div>
              <div class="field"><label for="region">State / province</label><input id="region" v-model="form.region" required autocomplete="address-level1" /></div>
              <div class="field"><label for="postal">Postal code</label><input id="postal" v-model="form.postal" required autocomplete="postal-code" /></div>
            </div>
            <div class="field"><label for="phone">Phone</label><input id="phone" v-model="form.phone" type="tel" autocomplete="tel" /></div>
          </fieldset>
          <fieldset v-if="cart.hasFirearm.value">
            <legend>Receiving dealer</legend>
            <p class="muted small">{{ brand.firearmNotice }}</p>
            <label v-for="d in dealers" :key="d" class="radio"><input v-model="form.dealer" type="radio" name="dealer" :value="d" /><span>{{ d }}</span></label>
          </fieldset>
          <fieldset>
            <legend>Payment</legend>
            <label class="radio"><input v-model="form.payment" type="radio" value="card" /><span>Credit or debit card</span></label>
            <label class="radio"><input v-model="form.payment" type="radio" value="bank" /><span>Bank transfer</span></label>
            <div class="gateway">The secure card form from your payment provider loads here once the Laravel API is connected. Card details never touch this site.</div>
          </fieldset>
        </div>

        <aside class="summary">
          <h2>Summary</h2>
          <ul>
            <li v-for="l in cart.lines.value" :key="l.slug + (l.variant || '')">
              <span class="thumb"><ProductMedia :media="l.media" :alt="l.name" sizes="70px" /><b>{{ l.qty }}</b></span>
              <span class="nm">{{ l.name }}<small v-if="l.variant">{{ l.variant }}</small></span>
              <span>{{ money(l.price * l.qty) }}</span>
            </li>
          </ul>
          <dl>
            <div><dt>Subtotal</dt><dd>{{ money(cart.subtotal.value) }}</dd></div>
            <div><dt>Shipping</dt><dd>{{ shipping ? money(shipping) : 'Free' }}</dd></div>
            <div class="total"><dt>Total</dt><dd>{{ money(cart.subtotal.value + shipping) }}</dd></div>
          </dl>
          <p v-if="err" class="err" role="alert">{{ err }}</p>
          <button class="btn block" :disabled="placing">{{ placing ? 'Placing order…' : `Place order — ${money(cart.subtotal.value + shipping)}` }}</button>
        </aside>
      </form>
    </template>
  </div>
</template>

<style scoped>
.page { padding-top: calc(var(--header-h) + 3rem); padding-bottom: 6rem; }
h1 { font-size: var(--step-5); margin-bottom: 2.5rem; }
.empty, .done { display: grid; gap: 1.5rem; justify-items: start; }
.done { padding-block: 3rem; }
.grid { display: grid; grid-template-columns: 1fr 400px; gap: 3rem; align-items: start; }
.steps { display: grid; gap: 1rem; }
fieldset { border: 1px solid var(--steel-700); padding: 1.5rem; margin: 0; display: grid; gap: 1rem; }
legend { font-family: var(--font-display); font-weight: 800; font-size: 1.5rem; padding: 0 .5rem; margin-left: -.5rem; }
.row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
.row3 { display: grid; grid-template-columns: 1.4fr 1fr 1fr; gap: 1rem; }
.small { font-size: .88rem; }
.radio { display: flex; gap: .8rem; align-items: center; padding: .9rem 1rem; border: 1px solid var(--steel-700); cursor: pointer; }
.radio:has(input:checked) { border-color: var(--fde); background: rgba(196, 164, 124, .08); }
.radio input { accent-color: var(--fde); width: 18px; height: 18px; }
.gateway { padding: 1.2rem; border: 1px dashed var(--steel-600); color: var(--steel-300); font-size: .9rem; }
.summary { position: sticky; top: calc(var(--header-h) + 1.5rem); padding: 1.6rem; background: var(--steel-850); border: 1px solid var(--steel-700); display: grid; gap: 1rem; }
.summary h2 { font-size: 1.8rem; }
.summary ul { list-style: none; padding: 0; margin: 0; display: grid; gap: .9rem; }
.summary li { display: grid; grid-template-columns: 64px 1fr auto; gap: .8rem; align-items: center; font-size: .92rem; }
.thumb { position: relative; aspect-ratio: 4/3; background: var(--steel-800); border: 1px solid var(--steel-700); display: grid; place-items: center; }
.thumb b { position: absolute; top: -8px; right: -8px; width: 20px; height: 20px; border-radius: 50%; background: var(--steel-600); font-size: .72rem; display: grid; place-items: center; }
.nm { display: grid; }
.nm small { color: var(--steel-400); }
dl { margin: 0; border-top: 1px solid var(--steel-700); padding-top: .6rem; }
dl div { display: flex; justify-content: space-between; padding: .45rem 0; }
dt { color: var(--steel-300); }
dd { margin: 0; }
.total { font-size: 1.2rem; font-weight: 600; }
.total dt { color: var(--bone); }
.err { color: var(--err); font-size: .9rem; }
@media (max-width: 900px) { .grid { grid-template-columns: 1fr; } .summary { position: static; } .row3, .row2 { grid-template-columns: 1fr; } }
</style>
