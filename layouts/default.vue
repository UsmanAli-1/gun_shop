<template>
  <div class="shell">
    <a href="#main" class="skip">Skip to content</a>
    <SiteHeader />
    <main id="main"><slot /></main>
    <SiteFooter />
    <ClientOnly><CartDrawer /></ClientOnly>
  </div>
</template>

<style scoped>
.skip { position: absolute; left: -999px; top: 8px; z-index: 100; background: var(--fde); color: var(--steel-950); padding: .6rem 1rem; }
.skip:focus { left: 8px; }
main { min-height: 70vh; }
</style>
