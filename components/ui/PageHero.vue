<script setup lang="ts">
import type { PhotoKey } from '~/utils/media'
// Designed page banner: real photo graded dark, side vignette, and a thin reticle line.
defineProps<{ title: string; lede?: string; crumb?: string; photo?: PhotoKey; pos?: string }>()
</script>
<template>
  <header class="banner" :class="{ 'has-photo': photo, 'theme-dark': photo }">
    <div v-if="photo" class="bg" aria-hidden="true"><Photo :name="photo" :pos="pos" eager sizes="100vw" /></div>
    <div class="grade" aria-hidden="true" />
    <svg class="ret" viewBox="0 0 400 400" aria-hidden="true">
      <circle cx="200" cy="200" r="150" fill="none" stroke="#E8E2D6" stroke-opacity=".12" />
      <circle cx="200" cy="200" r="60" fill="none" stroke="#E8E2D6" stroke-opacity=".1" />
      <path d="M200 0v140M200 260v140M0 200h140M260 200h140" stroke="#C4A47C" stroke-opacity=".35" />
      <circle cx="200" cy="200" r="3" fill="#E0412C" />
    </svg>
    <div class="wrap inner">
      <nav class="crumbs" aria-label="Breadcrumb"><NuxtLink to="/">Home</NuxtLink><span>/</span><span>{{ crumb || title }}</span></nav>
      <h1 class="stencil">{{ title }}</h1>
      <p v-if="lede" class="lede">{{ lede }}</p>
      <slot />
    </div>
  </header>
</template>

<style scoped>
.banner { position: relative; isolation: isolate; overflow: hidden; border-bottom: 1px solid var(--steel-700); background: var(--steel-950); }
.bg { position: absolute; inset: 0; z-index: -2; }
.bg :deep(.photo) { filter: grayscale(.35) contrast(1.1) brightness(.62); transform: scale(1.04); }
.grade { position: absolute; inset: 0; z-index: -1;
  background:
    linear-gradient(90deg, rgba(14,17,21,.96) 0%, rgba(14,17,21,.82) 38%, rgba(14,17,21,.25) 75%, rgba(14,17,21,.55) 100%),
    linear-gradient(0deg, rgba(14,17,21,.9), transparent 45%); }
.banner:not(.has-photo) .grade { background: radial-gradient(120% 80% at 80% 0%, rgba(196,164,124,.09), transparent 60%), linear-gradient(180deg, var(--steel-850), var(--steel-950)); }
.ret { position: absolute; right: 6%; top: 50%; width: min(420px, 40vw); transform: translateY(-40%); z-index: -1; }
.inner { padding: calc(var(--header-h) + clamp(3.5rem, 2rem + 5vw, 7rem)) var(--gutter) clamp(3rem, 2rem + 3vw, 5rem); }
h1 { font-size: var(--step-5); max-width: 12ch; text-shadow: 0 4px 40px rgba(0,0,0,.5); }
.lede { margin-top: 1.25rem; color: var(--bone-dim); }
@media (max-width: 760px) { .ret { display: none; } }
</style>
