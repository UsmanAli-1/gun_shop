<script setup lang="ts">
import type { FieldDef } from './ApiForm.vue'
import type { PhotoKey } from '~/utils/media'
defineProps<{ photo?: PhotoKey; title: string; lede: string; type: string; fields: FieldDef[]; submitLabel: string; successTitle: string; successText: string; aside?: { t: string; d: string }[] }>()
const { brand } = useAppConfig()
</script>

<template>
  <div>
    <PageHero :title="title" :lede="lede" :photo="photo" />
    <div class="wrap grid">
      <ApiForm :type="type" :fields="fields" :submit-label="submitLabel" :success-title="successTitle" :success-text="successText" />
      <aside>
        <dl>
          <div v-for="a in aside" :key="a.t"><dt>{{ a.t }}</dt><dd>{{ a.d }}</dd></div>
          <div><dt>Talk to a person</dt><dd>{{ brand.phone }}<br />{{ brand.hours }}<br /><a :href="`mailto:${brand.email}`" class="link-u">{{ brand.email }}</a></dd></div>
        </dl>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: 1.5fr 1fr; gap: clamp(2rem, 6vw, 6rem); padding-block: 4rem 6rem; }
dl { margin: 0; display: grid; gap: 1.6rem; }
dl div { border-top: 1px solid var(--steel-700); padding-top: 1rem; }
dt { font-family: var(--font-display); font-weight: 800; font-size: 1.35rem; }
dd { margin: .4rem 0 0; color: var(--steel-300); font-size: .95rem; }
@media (max-width: 900px) { .grid { grid-template-columns: 1fr; } }
</style>
