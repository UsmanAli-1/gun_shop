<script setup lang="ts">
import { photos, photoUrl, photoWidths, type PhotoKey } from '~/utils/media'
// Responsive photo: srcset from the CDN, lazy by default, eager + high priority for heroes.
const props = withDefaults(defineProps<{ name: PhotoKey; sizes?: string; ratio?: number; eager?: boolean; pos?: string; alt?: string; fit?: 'cover' | 'contain' }>(), {
  sizes: '100vw', ratio: 0, eager: false, pos: '50% 50%', fit: 'cover',
})
const p = computed(() => photos[props.name])
// With fit="contain" the whole photo is shown, so never ask the CDN to crop it to a ratio.
const h = (w: number) => (props.ratio && props.fit === 'cover' ? Math.round(w / props.ratio) : undefined)
const srcset = computed(() => photoWidths(props.name).map((w) => `${photoUrl(props.name, w, h(w))} ${w}w`).join(', '))
const failed = ref(false)
</script>

<template>
  <img
    class="photo"
    :class="[fit, { broken: failed }]"
    :src="photoUrl(name, 1200, h(1200))"
    :srcset="srcset"
    :sizes="sizes"
    :alt="alt ?? p.alt"
    :loading="eager ? 'eager' : 'lazy'"
    :fetchpriority="eager ? 'high' : 'auto'"
    decoding="async"
    :style="{ objectPosition: pos }"
    @error="failed = true"
  />
</template>

<style scoped>
.photo { width: 100%; height: 100%; object-fit: cover; display: block; background: var(--steel-800); }
.photo.contain { object-fit: contain; background: transparent; }
.photo.broken { color: transparent; background: radial-gradient(80% 80% at 50% 40%, var(--steel-700), var(--steel-900)); }
</style>
