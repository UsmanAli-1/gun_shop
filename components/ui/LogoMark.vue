<script setup lang="ts">
const { brand } = useAppConfig()
</script>
<template>
  <span class="logo">
    <img class="mark" src="/brand/logo.webp" :alt="`${brand.name} emblem`" width="542" height="478" decoding="async" />
    <span class="word">{{ brand.short }}<em>Traders</em></span>
  </span>
</template>
<style scoped>
.logo { display: inline-flex; align-items: center; gap: .7rem; color: var(--bone); }
.mark { height: 46px; width: auto; display: block; filter: drop-shadow(0 2px 6px rgba(0, 0, 0, .45)); }
.word { font-family: var(--font-stencil); font-weight: 900; font-size: 1.6rem; text-transform: uppercase; letter-spacing: .02em; line-height: 1; }
.word em { font-style: normal; font-family: var(--font-display); font-weight: 500; color: var(--fde); margin-left: .35rem; font-size: 1.15rem; letter-spacing: .08em; }
@media (max-width: 520px) { .logo { gap: .5rem; } .mark { height: 38px; } .word { font-size: 1.25rem; } .word em { font-size: .85rem; margin-left: .25rem; } }
</style>
