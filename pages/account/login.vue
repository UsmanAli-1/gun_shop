<script setup lang="ts">
useSeoMeta({ title: 'Sign in', robots: 'noindex' })
const mode = ref<'login' | 'register'>('login')
const form = reactive({ name: '', email: '', password: '' })
const msg = ref('')
function submit() {
  // Wire to Laravel Sanctum: POST /login or /register, then GET /user.
  msg.value = mode.value === 'login'
    ? 'Sign-in connects to the Laravel API. In this demo nothing is sent.'
    : 'Account creation connects to the Laravel API. In this demo nothing is sent.'
}
</script>

<template>
  <div class="wrap page">
    <div class="card plate">
      <div class="tabs" role="tablist">
        <button role="tab" :aria-selected="mode === 'login'" @click="mode = 'login'; msg = ''">Sign in</button>
        <button role="tab" :aria-selected="mode === 'register'" @click="mode = 'register'; msg = ''">Create account</button>
      </div>
      <h1 class="stencil">{{ mode === 'login' ? 'Welcome back' : 'Create account' }}</h1>
      <p class="muted">{{ mode === 'login' ? 'Track orders, warranty claims and saved dealers.' : 'Save your dealer, track orders and check out faster.' }}</p>
      <form @submit.prevent="submit">
        <div v-if="mode === 'register'" class="field"><label for="n">Name</label><input id="n" v-model="form.name" required autocomplete="name" /></div>
        <div class="field"><label for="e">Email</label><input id="e" v-model="form.email" type="email" required autocomplete="email" /></div>
        <div class="field"><label for="p">Password</label><input id="p" v-model="form.password" type="password" required :autocomplete="mode === 'login' ? 'current-password' : 'new-password'" minlength="8" /></div>
        <button class="btn block">{{ mode === 'login' ? 'Sign in' : 'Create account' }}</button>
        <p v-if="msg" class="msg" role="status">{{ msg }}</p>
      </form>
    </div>
  </div>
</template>

<style scoped>
.page { padding-top: calc(var(--header-h) + 4rem); padding-bottom: 6rem; display: grid; place-items: center; }
.card { width: min(480px, 100%); padding: 2.4rem; border: 1px solid var(--steel-700); }
.tabs { display: grid; grid-template-columns: 1fr 1fr; margin-bottom: 2rem; border-bottom: 1px solid var(--steel-700); }
.tabs button { background: none; border: 0; padding: .8rem 0; font-family: var(--font-display); font-weight: 700; font-size: 1.2rem; color: var(--steel-400); border-bottom: 2px solid transparent; margin-bottom: -1px; }
.tabs button[aria-selected='true'] { color: var(--bone); border-color: var(--fde); }
h1 { font-size: 3rem; margin-bottom: .6rem; }
form { display: grid; gap: 1rem; margin-top: 1.8rem; }
.msg { font-size: .9rem; color: var(--steel-300); }
</style>
