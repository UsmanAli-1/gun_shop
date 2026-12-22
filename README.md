# Salaar Traders — Nuxt storefront

Firearms, optics, holsters and body-armor storefront built with **Nuxt 3 + Three.js + GSAP**. Page structure follows a modern
optics/firearms store (mega-menu shop, category listings, product pages, support portals, programs, about,
blog, policies) with original branding, copy and product data.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build → .output/
node .output/server/index.mjs
```

Node 20+ recommended.

## Rename the brand

Everything brand-specific is in `app.config.ts` (name, contact, socials, firearm notice, free-shipping
threshold). The logo mark is `components/ui/LogoMark.vue`. Colours and type are tokens at the top of
`assets/css/main.css`.

## Switching to the Laravel API

All requests go through `composables/useApi.ts` using `runtimeConfig.public.apiBase`.

```env
NUXT_PUBLIC_API_BASE=https://api.yourdomain.com/api/v1
```

Then delete `server/api` and `server/data` (or keep them for local work). Enable CORS for the Nuxt origin
in Laravel (`config/cors.php`). Use Sanctum for auth — `pages/account/login.vue` has the hook point.

### API contract (match these in Laravel resources)

| Method | Endpoint | Query / body | Response |
|---|---|---|---|
| GET | `/products` | `category` (comma list), `q`, `sort` = `price_asc` \| `price_desc` \| `rating` \| `newest`, `featured`, `deals`, `open_box`, `page`, `per_page` | `{ data: Product[], meta: { current_page, per_page, total, last_page } }` |
| GET | `/products/{slug}` | | `{ data: Product, related: Product[] }` |
| GET | `/categories` | | `{ data: Category[] }` (with `count`) |
| GET | `/reviews` | | `{ data: Review[] }` |
| GET | `/posts` | | `{ data: Post[] }` (no `body`) |
| GET | `/posts/{slug}` | | `{ data: Post }` |
| POST | `/forms/{type}` | `newsletter`, `contact`, `warranty`, `returns`, `dealer`, `military` | `{ message, reference }` or **422** `{ errors: { field: [msg] } }` |
| POST | `/orders` | `{ items: [{ slug, qty, variant }], customer: {...} }` | `{ data: { number, subtotal, status } }` |

Field shapes for `Product`, `Category`, `Review` and `Post` are the TypeScript types in
`server/data/catalog.ts`. The 422 shape is Laravel's default validation response, so the forms show
Laravel errors inline with no changes.


## The 3D pistol (home page)

`components/home/Gun3D.client.vue` + `utils/three/kit.ts`. The pistol is a real-time Three.js model (PBR
materials, studio lighting) built in code, so there's no model file to download. One fixed canvas sits over
the page; any element with `data-dock` is a slot the pistol flies into as you scroll:

| Dock | What happens |
|---|---|
| Hero | Hovers and slowly turns |
| Parts (3 docks in a tall section) | Opens into an exploded view; part labels track the 3D parts |
| Under cover | Drops muzzle-first into a 3D Kydex IWB holster |
| Back pocket | Drops into a 3D pocket holster |
| Dot on | Turns to show the optic with the red dot lit |
| Landing card | Settles onto the Glock 19 Gen5 product card |

Move a dock in the markup (`components/home/HomeJourney.vue`) and the pistol follows. Pose attributes:
`data-rx/ry/rz`, `data-fit` (+ `data-fit-m` for phones), `data-explode`, `data-dot`, `data-idle`,
`data-holster="iwb|pocket"`. If WebGL isn't available, each dock shows a pre-rendered image instead.

Have a real GLB model of the client's pistol? Load it with `GLTFLoader` in `Gun3D.client.vue` in place of
`kit.buildPistol()`; the docking system doesn't change.

## Photos and renders

- **Photography** (`utils/media.ts`): real photos from Unsplash (free for commercial use under the Unsplash
  License), served from Unsplash's CDN with responsive `srcset`. Swap any key for the client's own photos.
  Each entry keeps a link to its Unsplash page for credit.
- **3D renders** (`public/renders/*.webp`): optics, mounts and armor plates rendered from the same 3D kit.
  Re-render with `npm run dev`, then `node scripts/render-products.mjs` (needs Playwright).
- Products reference images through `media` in `server/data/catalog.ts`, e.g.
  `[{ photo: 'pistolBlack' }, { render: 'pistol' }]`. From Laravel, return the same shape or swap
  `ProductMedia.vue` to read a URL.

## Performance notes

- Fonts are self-hosted (latin subset only) via Fontsource — no Google Fonts request.
- GSAP is loaded with dynamic `import()` after mount, so it's not in the initial bundle.
- Photos are lazy-loaded with responsive `srcset`; renders are WebP (~35 KB each).
- Three.js loads only on the home page, after first paint, and stops rendering when the pistol is off-screen.
- About and policy pages are prerendered; home and product pages use SWR caching (`routeRules` in `nuxt.config.ts`).
- Cart and checkout are client-only and `noindex`.
- Product pages ship `Product` JSON-LD for rich results.

## Pages

`/` · `/shop` (+ `?category=`, `?q=`, `?deals=1`, `?sort=`) · `/product/[slug]` · `/gear` · `/open-box` · `/cart` ·
`/checkout` · `/account/login` · `/contact` · `/returns` · `/warranty` · `/military` · `/dealers` ·
`/about` (company, story, values, programs on one page) · `/blog` · `/blog/[slug]` · `/policies/[shipping|returns|warranty|terms|privacy|prop-65]`


## Currency, brand and photos

- Prices are stored in USD in `server/data/catalog.ts` and shown in Pakistani rupees: `money()` in `utils/format.ts` multiplies by `USD_TO_PKR` (280). Change that one number to update every price.
- Brand name, contact details and the shipping threshold live in `app.config.ts`; the emblem is `public/brand/logo.webp` and is used by `components/ui/LogoMark.vue`.
- Product photos are downloaded into `public/photos/` (three widths each) and listed in `utils/media.ts` with a link back to the Unsplash page they came from (Unsplash License, free for commercial use).


## Hero interaction
On the home page the hero pistol is playable while the page is at the top:

- Drag it to turn it (it eases back to rest), and it leans gently towards the cursor.
- Click or tap the trigger: the pistol swings to face you, fires, and the bullet cracks the screen. The cracked glass stays for five seconds.
- The effect is built from `components/home/Gun3D.client.vue` (aim, recoil, flash, casing, smoke, bullet), `utils/glassCrack.ts` (procedural cracks as SVG) and `utils/sfx.ts` (synthesized sounds, with a mute button under the pistol).
