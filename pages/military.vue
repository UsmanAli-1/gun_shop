<script setup lang="ts">
useSeoMeta({ title: 'Military & law enforcement', description: 'Program pricing for active duty, veterans, law enforcement and first responders.' })
const fields = [
  { name: 'name', label: 'Full name', required: true, autocomplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', required: true, autocomplete: 'email' },
  { name: 'service', label: 'Service', required: true, options: ['Active duty', 'Veteran', 'Law enforcement', 'Fire / EMS', 'Agency purchasing'] },
  { name: 'agency', label: 'Branch or agency' },
  { name: 'notes', label: 'Agency quote details (optional)', type: 'textarea' },
]
</script>
<template>
  <FormPage photo="soldierVest" title="Military & law enforcement" lede="Verify once and get program pricing on every order. Agencies can request a duty-gear quote." type="military" :fields="fields" submit-label="Verify my service" success-title="Verification started" success-text="We'll email a short verification link. Program pricing applies as soon as it's confirmed."
    :aside="[{ t: 'Who qualifies', d: 'Active duty, reserve, National Guard, veterans, sworn law enforcement, fire and EMS.' }, { t: 'Agency orders', d: 'Bulk pricing on duty optics, holsters and mounts, with net-30 terms for approved agencies.' }]" />
</template>
