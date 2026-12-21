<script setup lang="ts">
const { brand } = useAppConfig()
</script>
<template>
  <span class="logo">
    <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
      <path d="M4 6h32l-4 6H8z M8 16h24v8H8z M8 28h24l4 6H4z" fill="currentColor" />
      <circle cx="20" cy="20" r="2.4" fill="#E0412C" />
    </svg>
    <span class="word">{{ brand.short }}<em>Arms</em></span>
  </span>
</template>
<style scoped>
.logo { display: inline-flex; align-items: center; gap: .6rem; color: var(--bone); }
.word { font-family: var(--font-stencil); font-weight: 900; font-size: 1.7rem; text-transform: uppercase; letter-spacing: .02em; line-height: 1; }
.word em { font-style: normal; font-family: var(--font-display); font-weight: 500; color: var(--fde); margin-left: .3rem; font-size: 1.2rem; letter-spacing: .08em; }
</style>
