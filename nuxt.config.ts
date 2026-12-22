// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',

  // Pin the source folder to the project root so the layout works on Nuxt 3 and Nuxt 4 alike
  // (Nuxt 4 otherwise looks for pages/components/composables inside app/).
  srcDir: '.',
  imports: { dirs: ['composables', 'utils'] },
  devtools: { enabled: false },

  // Self-hosted fonts (latin subset only) — no third-party request, no layout shift from late font swaps.
  css: [
    '@fontsource/big-shoulders-stencil-display/latin-900',
    '@fontsource/big-shoulders-display/latin-500',
    '@fontsource/big-shoulders-display/latin-700',
    '@fontsource/big-shoulders-display/latin-800',
    '@fontsource/archivo/latin-400',
    '@fontsource/archivo/latin-500',
    '@fontsource/archivo/latin-600',
    '~/assets/css/main.css',
  ],

  components: [{ path: '~/components', pathPrefix: false }],

  runtimeConfig: {
    public: {
      // Demo API lives in /server/api. When the Laravel API is ready set
      // NUXT_PUBLIC_API_BASE=https://api.yourdomain.com/api/v1 in .env — no code changes needed.
      apiBase: '/api',
      siteUrl: 'https://salaartraders.example',
    },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      titleTemplate: '%s · Salaar Traders',
      meta: [
        { name: 'theme-color', content: '#161B21' },
        { name: 'description', content: 'Handguns, rifles, optics and carry gear — inspected, test-fired and backed for life.' },
        { property: 'og:site_name', content: 'Salaar Traders' },
        { property: 'og:type', content: 'website' },
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/favicon.png' },
      ],
      // Apply a saved light theme before first paint (dark is the default).
      script: [{ innerHTML: "try{if(localStorage.getItem('salaar.theme')==='light')document.documentElement.setAttribute('data-theme','light')}catch(e){}", tagPosition: 'head' }],
    },
    pageTransition: { name: 'page', mode: 'out-in' },
  },

  // Static marketing/info pages are prerendered, catalog pages are cached and revalidated.
  routeRules: {
    '/': { swr: 600 },
    '/about': { prerender: true },
    '/about/story': { redirect: '/about#story' },
    '/about/values': { redirect: '/about#values' },
    '/policies/**': { prerender: true },
    '/blog/**': { swr: 3600 },
    '/product/**': { swr: 600 },
    '/api/**': { cors: true },
    '/account/**': { ssr: false },
    '/cart': { ssr: false },
    '/checkout': { ssr: false },
  },

  nitro: {
    compressPublicAssets: true,
    // Only truly static pages are prerendered. Catalog pages stay server-rendered so
    // filter URLs like /shop?category=rifles always render the right products.
    prerender: {
      crawlLinks: false,
      routes: ['/about', '/policies/shipping', '/policies/returns', '/policies/warranty', '/policies/terms', '/policies/privacy', '/policies/prop-65'],
    },
  },

  experimental: {
    payloadExtraction: true,
  },

  vite: {
    build: { cssCodeSplit: true },
    optimizeDeps: { include: ['gsap', 'gsap/ScrollTrigger'] },
  },
})
