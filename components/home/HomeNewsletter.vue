<script setup lang="ts">
import { apiFetch } from '~/composables/useApi'
const email = ref('')
const state = ref<'idle' | 'sending' | 'done' | 'error'>('idle')
const msg = ref('')
async function submit() {
  state.value = 'sending'
  try {
    await apiFetch('/forms/newsletter', { method: 'POST', body: { email: email.value } })
    state.value = 'done'
    msg.value = 'You are on the list. Check your inbox to confirm.'
  } catch (e: any) {
    state.value = 'error'
    msg.value = (e?.data?.errors ?? e?.data?.data?.errors)?.email?.[0] ?? 'Enter a valid email address and try again.'
  }
}
</script>

<template>
  <section class="section nl">
    <div class="wrap grid">
      <div>
        <h2>Restocks and range notes, twice a month</h2>
        <p class="muted">New products, restocks and subscriber-only pricing. Unsubscribe any time.</p>
      </div>
      <form @submit.prevent="submit">
        <div class="row">
          <label for="nl-email" class="sr-only">Email address</label>
          <input id="nl-email" v-model="email" type="email" required placeholder="you@example.com" autocomplete="email" />
          <button class="btn" :disabled="state === 'sending'">{{ state === 'sending' ? 'Signing up…' : 'Sign up' }}</button>
        </div>
        <p v-if="msg" class="msg" :class="state" role="status">{{ msg }}</p>
      </form>
    </div>
  </section>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3rem; align-items: end; }
h2 { font-size: var(--step-3); max-width: 16ch; margin-bottom: .8rem; }
.row { display: flex; border-bottom: 2px solid var(--steel-600); }
.row:focus-within { border-color: var(--fde); }
input { flex: 1; min-height: 60px; background: none; border: 0; font-size: 1.2rem; padding: 0 .2rem; }
input:focus { outline: none; }
.msg { margin-top: .8rem; font-size: .92rem; }
.msg.done { color: var(--ok); }
.msg.error { color: var(--err); }
@media (max-width: 860px) { .grid { grid-template-columns: 1fr; } .row { flex-direction: column; gap: .8rem; border: 0; } .row input { border-bottom: 2px solid var(--steel-600); } }
</style>
