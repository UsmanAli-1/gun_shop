<script setup lang="ts">
useSeoMeta({ title: 'Start a return' })
const fields = [
  { name: 'name', label: 'Name', required: true, autocomplete: 'name' },
  { name: 'email', label: 'Email used on the order', type: 'email', required: true, autocomplete: 'email' },
  { name: 'order', label: 'Order number', required: true, placeholder: 'IV-1234567' },
  { name: 'reason', label: 'Reason', options: ['Wrong size or fit', 'Changed my mind', 'Arrived damaged', 'Other'] },
  { name: 'notes', label: 'Anything else we should know', type: 'textarea' },
]
</script>
<template>
  <FormPage photo="holstersTable2" title="Start a return" lede="Return unused items within 30 days for a full refund. We'll email a prepaid label." type="returns" :fields="fields" submit-label="Request return label" success-title="Return requested" success-text="Your prepaid label is on its way to your inbox."
    :aside="[{ t: 'What can be returned', d: 'Optics, holsters, mounts and armor in original packaging. Firearms are returned through your receiving dealer.' }, { t: 'Refund timing', d: 'Refunds post within 5 business days of the package reaching us.' }]" />
</template>
