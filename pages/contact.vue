<script setup lang="ts">
useSeoMeta({ title: 'Contact us', description: 'Questions about a product, an order or a warranty claim? Talk to our team.' })
const fields = [
  { name: 'name', label: 'Name', required: true, autocomplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', required: true, autocomplete: 'email' },
  { name: 'topic', label: 'Topic', options: ['Product question', 'Order status', 'Warranty', 'Dealer or agency sales', 'Something else'] },
  { name: 'order', label: 'Order number (if you have one)' },
  { name: 'message', label: 'Message', type: 'textarea', required: true },
]
</script>
<template>
  <FormPage photo="handGun" title="Contact us" lede="Ask about fit, compatibility or an order. A real person on our team replies within one business day." type="contact" :fields="fields" submit-label="Send message" success-title="Message sent" success-text="We'll reply to your email within one business day."
    :aside="[{ t: 'Order status', d: 'Your shipping confirmation email has a tracking link. Firearms show as delivered when they reach your dealer.' }, { t: 'Compatibility', d: 'Tell us the exact pistol or rifle model and we will confirm optic footprints and holster fit.' }]" />
</template>
