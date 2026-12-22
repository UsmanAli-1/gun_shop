<script setup lang="ts">
const route = useRoute()
const { brand } = useAppConfig()
type Policy = { title: string; lede: string; sections: { h: string; p: string[] }[] }
const policies: Record<string, Policy> = {
  shipping: { title: 'Shipping details', lede: 'How and when your order ships.', sections: [
    { h: 'Processing time', p: ['Orders placed before 2pm on business days ship the same day. Orders placed later ship the next business day.'] },
    { h: 'Rates', p: [`Optics, holsters, mounts and armor ship free on orders over ${money(brand.freeShippingOver)}. Orders under that ship for a flat ${money(12)}.`] },
    { h: 'Firearms', p: [brand.firearmNotice, 'You pick a receiving dealer at checkout. We email you when your firearm arrives, and the dealer completes the transfer.'] },
    { h: 'Restricted locations', p: ['Some products cannot ship to every state or country. Checkout will warn you before you pay if an item in your cart is restricted for your address.'] },
  ] },
  returns: { title: 'Return policy', lede: 'Not right for you? Send it back within 30 days.', sections: [
    { h: '30-day returns', p: ['Unused optics, holsters, mounts and armor can be returned within 30 days of delivery for a full refund to the original payment method.'] },
    { h: 'Condition', p: ['Items must be in original packaging with all accessories. Holsters must not show wear from carry.'] },
    { h: 'Firearms', p: ['Firearm returns are handled through your receiving dealer and follow local transfer law. Contact us before starting one.'] },
    { h: 'How to return', p: ['Start a return from the returns page. We email a prepaid label, and refunds post within 5 business days of receipt.'] },
  ] },
  warranty: { title: 'Warranty policy', lede: 'Our optics and holsters are backed for life.', sections: [
    { h: 'Lifetime warranty', p: ['If an optic or holster fails because of a defect in materials or workmanship, we repair or replace it. The warranty transfers to any owner, and no receipt or registration is needed.'] },
    { h: 'Electronics', p: ['Illumination electronics are covered for five years. Batteries are not covered.'] },
    { h: 'Not covered', p: ['Intentional damage, loss, theft, cosmetic wear, and damage from improper mounting or modification.'] },
    { h: 'Firearms', p: ['Firearms are covered by the manufacturer warranty included in the box.'] },
  ] },
  terms: { title: 'Terms of use', lede: 'The rules for using this website.', sections: [
    { h: 'Using this site', p: ['By using this site you agree to these terms. Prices and availability can change without notice.'] },
    { h: 'Legal purchases', p: ['You are responsible for knowing and following the laws that apply to you. We may cancel orders that cannot legally be fulfilled.'] },
    { h: 'Content', p: ['All text, illustrations and product names on this site belong to us and may not be reused without permission.'] },
  ] },
  privacy: { title: 'Privacy policy', lede: 'What we collect and why.', sections: [
    { h: 'What we collect', p: ['Your name, contact details, shipping address and order history. Payment details are handled by our payment provider and never stored on our servers.'] },
    { h: 'How we use it', p: ['To fulfil orders, process warranty claims and, if you sign up, send our newsletter. We never sell your information.'] },
    { h: 'Your choices', p: ['Unsubscribe from email at any time, or contact us to export or delete your data.'] },
  ] },
  'prop-65': { title: 'Prop 65', lede: 'California Proposition 65 notice.', sections: [
    { h: 'Notice', p: ['Some products sold on this site can expose you to chemicals, including lead, known to the State of California to cause cancer and birth defects or other reproductive harm. For more information visit the official Prop 65 warnings website.'] },
  ] },
}
const policy = computed(() => policies[String(route.params.slug)])
if (!policy.value) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
useSeoMeta({ title: () => policy.value.title })
const others = computed(() => Object.entries(policies).filter(([k]) => k !== route.params.slug))
</script>

<template>
  <div>
    <PageHero photo="pistolGray" :title="policy.title" :lede="policy.lede" />
    <div class="wrap grid">
      <article class="prose">
        <template v-for="s in policy.sections" :key="s.h">
          <h2>{{ s.h }}</h2>
          <p v-for="(p, i) in s.p" :key="i">{{ p }}</p>
        </template>
        <p class="muted updated">Last updated November 2026</p>
      </article>
      <nav aria-label="Other policies">
        <p class="h">Other policies</p>
        <NuxtLink v-for="[k, v] in others" :key="k" :to="`/policies/${k}`">{{ v.title }}</NuxtLink>
      </nav>
    </div>
  </div>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: 1fr 260px; gap: 4rem; padding-block: 3rem 6rem; }
.prose h2:first-child { margin-top: 0; }
.prose p { color: var(--bone-dim); }
.updated { margin-top: 3rem !important; font-size: .88rem; }
nav { display: grid; gap: .6rem; align-content: start; position: sticky; top: calc(var(--header-h) + 2rem); }
nav .h { font-family: var(--font-display); font-weight: 700; color: var(--fde); font-size: 1.1rem; }
nav a { color: var(--bone-dim); }
nav a:hover { color: var(--bone); }
@media (max-width: 860px) { .grid { grid-template-columns: 1fr; } nav { position: static; } }
</style>
