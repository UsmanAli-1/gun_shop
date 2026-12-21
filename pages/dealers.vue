<script setup lang="ts">
useSeoMeta({ title: 'Dealer application' })
const fields = [
  { name: 'business', label: 'Business name', required: true, autocomplete: 'organization' },
  { name: 'name', label: 'Contact name', required: true, autocomplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', required: true, autocomplete: 'email' },
  { name: 'phone', label: 'Phone', type: 'tel', autocomplete: 'tel' },
  { name: 'license', label: 'Dealer licence number' },
  { name: 'type', label: 'Business type', options: ['Retail store', 'Online retailer', 'Range', 'Gunsmith', 'Distributor'] },
  { name: 'about', label: 'Tell us about your business', type: 'textarea' },
]
</script>
<template>
  <FormPage photo="holstersTable" title="Become a dealer" lede="Stock our optics and holsters, receive transfers, and get listed on our dealer locator." type="dealer" :fields="fields" submit-label="Submit application" success-title="Application received" success-text="Our dealer team reviews applications within five business days."
    :aside="[{ t: 'Dealer benefits', d: 'Tiered wholesale pricing, co-op marketing, demo units and priority warranty handling.' }, { t: 'Transfer partners', d: 'Licensed dealers can receive customer firearm transfers and earn a transfer fee.' }]" />
</template>
