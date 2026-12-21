<script setup lang="ts">
import type { NuxtError } from '#app'
const props = defineProps<{ error: NuxtError }>()
const is404 = computed(() => props.error.statusCode === 404)
useSeoMeta({ title: () => (is404.value ? 'Page not found' : 'Something went wrong') })
</script>

<template>
  <NuxtLayout>
    <section class="err plate">
      <div class="wrap inner">
        <svg viewBox="0 0 240 240" width="200" aria-hidden="true">
          <circle cx="120" cy="120" r="90" fill="none" stroke="#3A4450" stroke-width="2" />
          <circle cx="120" cy="120" r="50" fill="none" stroke="#3A4450" stroke-width="2" />
          <path d="M120 10v60M120 170v60M10 120h60M170 120h60" stroke="#C4A47C" stroke-width="2" />
          <circle cx="168" cy="72" r="6" fill="#E0412C" />
        </svg>
        <p class="kicker">Error {{ error.statusCode }}</p>
        <h1 class="stencil">{{ is404 ? 'Missed the target' : 'Something jammed' }}</h1>
        <p class="lede">{{ is404 ? "That page doesn't exist or has moved. Try the shop or search for a product." : 'The page failed to load. Try again in a moment.' }}</p>
        <div class="ctas">
          <button class="btn" @click="clearError({ redirect: '/shop' })">Go to the shop</button>
          <button class="btn ghost" @click="clearError({ redirect: '/' })">Back to home</button>
        </div>
      </div>
    </section>
  </NuxtLayout>
</template>

<style scoped>
.err { min-height: 90vh; display: grid; align-items: center; padding-top: var(--header-h); }
.inner { display: grid; justify-items: start; gap: 1.2rem; }
h1 { font-size: var(--step-5); }
.ctas { display: flex; gap: .8rem; flex-wrap: wrap; margin-top: 1rem; }
</style>
