<script setup lang="ts">
import { apiFetch } from '~/composables/useApi'
// Generic form that posts to /forms/:type and shows Laravel-style 422 errors inline.
export interface FieldDef { name: string; label: string; type?: string; required?: boolean; options?: string[]; full?: boolean; autocomplete?: string; placeholder?: string }
const props = defineProps<{ type: string; fields: FieldDef[]; submitLabel: string; successTitle: string; successText: string }>()

const values = reactive<Record<string, string>>(Object.fromEntries(props.fields.map((f) => [f.name, ''])))
const errors = ref<Record<string, string[]>>({})
const state = ref<'idle' | 'sending' | 'done'>('idle')
const ref_ = ref('')
const general = ref('')

async function submit() {
  state.value = 'sending'
  errors.value = {}
  general.value = ''
  try {
    const res = await apiFetch<{ reference: string }>(`/forms/${props.type}`, { method: 'POST', body: values })
    ref_.value = res.reference
    state.value = 'done'
  } catch (e: any) {
    errors.value = e?.data?.errors ?? e?.data?.data?.errors ?? {}  // Laravel 422 shape, or the demo shape
    if (!Object.keys(errors.value).length) general.value = 'Something went wrong sending the form. Try again in a minute.'
    state.value = 'idle'
  }
}
</script>

<template>
  <div v-if="state === 'done'" class="done" role="status">
    <h2>{{ successTitle }}</h2>
    <p>{{ successText }}</p>
    <p class="muted">Reference: <strong>{{ ref_ }}</strong></p>
  </div>
  <form v-else class="form" novalidate @submit.prevent="submit">
    <div v-for="f in fields" :key="f.name" class="field" :class="{ full: f.full || f.type === 'textarea' }">
      <label :for="`${type}-${f.name}`">{{ f.label }}<span v-if="f.required" aria-hidden="true"> *</span></label>
      <textarea v-if="f.type === 'textarea'" :id="`${type}-${f.name}`" v-model="values[f.name]" :required="f.required" :placeholder="f.placeholder" :aria-invalid="!!errors[f.name]" />
      <select v-else-if="f.options" :id="`${type}-${f.name}`" v-model="values[f.name]" :required="f.required" :aria-invalid="!!errors[f.name]">
        <option value="" disabled>Select…</option>
        <option v-for="o in f.options" :key="o">{{ o }}</option>
      </select>
      <input v-else :id="`${type}-${f.name}`" v-model="values[f.name]" :type="f.type || 'text'" :required="f.required" :autocomplete="f.autocomplete" :placeholder="f.placeholder" :aria-invalid="!!errors[f.name]" />
      <span v-if="errors[f.name]" class="err">{{ errors[f.name][0] }}</span>
    </div>
    <p v-if="general" class="err full" role="alert">{{ general }}</p>
    <div class="full"><button class="btn" :disabled="state === 'sending'">{{ state === 'sending' ? 'Sending…' : submitLabel }}</button></div>
  </form>
</template>

<style scoped>
.form { display: grid; grid-template-columns: 1fr 1fr; gap: 1.2rem; }
.full { grid-column: 1 / -1; }
.done { padding: 2rem; border: 1px solid var(--fde); background: rgba(196, 164, 124, .06); display: grid; gap: .6rem; }
.done h2 { font-size: var(--step-2); }
@media (max-width: 640px) { .form { grid-template-columns: 1fr; } }
</style>
