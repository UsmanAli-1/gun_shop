<script setup lang="ts">
useSeoMeta({ title: 'Warranty claim' })
const fields = [
  { name: 'name', label: 'Name', required: true, autocomplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', required: true, autocomplete: 'email' },
  { name: 'product', label: 'Product', required: true, placeholder: 'e.g. Crestline 1-6 FFP' },
  { name: 'serial', label: 'Serial number' },
  { name: 'issue', label: 'Describe the problem', type: 'textarea', required: true },
]
</script>
<template>
  <FormPage photo="holsterBench" title="Warranty claim" lede="Optics and holsters are covered for life against defects. No receipt, no registration." type="warranty" :fields="fields" submit-label="Submit claim" success-title="Claim received" success-text="We'll email repair or replacement instructions within two business days."
    :aside="[{ t: 'What is covered', d: 'Defects in materials and workmanship for the life of the product, for any owner.' }, { t: 'Turnaround', d: 'Most repairs and replacements ship back within 10 business days.' }]" />
</template>
