// Demo catalog. Shapes mirror what the Laravel API resources should return,
// so swapping the base URL is the only change needed. See README → "API contract".

export type Spec = { label: string; value: string }
export type Variant = { name: string; options: string[] }
/** A gallery entry: a photo key from utils/media.ts or a local 3D render. `pos` is the CSS object-position. */
export type Media = { photo?: string; render?: string; pos?: string }

export interface Category {
  slug: string
  name: string
  group: 'Firearms' | 'Optics' | 'Carry & mounts' | 'Armor & gear'
  blurb: string
  art: string
}

export interface Product {
  id: number
  slug: string
  name: string
  category: string
  price: number
  compareAt?: number
  rating: number
  reviewCount: number
  badge?: 'New' | 'Deal' | 'Open box' | 'Best seller'
  art: string
  media: Media[]
  finish: string
  short: string
  description: string
  features: string[]
  specs: Spec[]
  variants?: Variant[]
  stock: number
  firearm?: boolean
  featured?: boolean
  openBox?: boolean
}

export const categories: Category[] = [
  { slug: 'handguns', name: 'Handguns', group: 'Firearms', blurb: 'Striker and hammer-fired pistols for carry, duty and competition.', art: 'pistol' },
  { slug: 'rifles', name: 'Rifles', group: 'Firearms', blurb: 'Carbines, SBRs and precision bolt guns.', art: 'rifle' },
  { slug: 'dot-sights', name: 'Dot sights', group: 'Optics', blurb: 'Open and enclosed reflex sights for pistol, rifle and shotgun.', art: 'reddot' },
  { slug: 'lpvo', name: 'Low power variables', group: 'Optics', blurb: '1-6x to 1-10x, first and second focal plane.', art: 'lpvo' },
  { slug: 'prism-scopes', name: 'Prism scopes', group: 'Optics', blurb: 'Fixed-power prisms with etched reticles.', art: 'prism' },
  { slug: 'riflescopes', name: 'Precision riflescopes', group: 'Optics', blurb: 'Long-range glass that tracks and holds.', art: 'longscope' },
  { slug: 'holsters', name: 'Holsters', group: 'Carry & mounts', blurb: 'IWB, AIWB, pocket and duty holsters.', art: 'holster' },
  { slug: 'mounts', name: 'Mounts & rings', group: 'Carry & mounts', blurb: 'Cantilever mounts, offsets and risers.', art: 'mount' },
  { slug: 'armor', name: 'Body armor', group: 'Armor & gear', blurb: 'Rifle plates, plate carriers and ballistic helmets.', art: 'plate' },
  { slug: 'gear', name: 'Range gear', group: 'Armor & gear', blurb: 'Magazines and range essentials.', art: 'magazine' },
]


// Gallery for each product: real photography (keys in utils/media.ts).
const media: Record<string, Media[]> = {
  'glock-19-gen5': [{ photo: 'pistolGray' }, { photo: 'glockBlack' }, { photo: 'glockHolsterDot' }],
  'glock-17-gen5': [{ photo: 'glockLight' }, { photo: 'glockHand' }],
  'glock-20-gen4': [{ photo: 'glockHand' }, { photo: 'pistolGray' }],
  'glock-42': [{ photo: 'glockParts' }, { photo: 'pistolAmmo' }, { photo: 'glockIwb' }],
  'colt-m4-carbine': [{ photo: 'rifleLog' }, { photo: 'camoRifle' }],
  'sig-mcx-rattler': [{ photo: 'tacticalBlack', pos: '50% 35%' }, { photo: 'manRifle' }],
  'ruger-precision-rifle': [{ photo: 'rifleScopeSoil' }, { photo: 'sniperMan' }],
  'trijicon-rmr-type-2': [{ photo: 'dotPistolRed' }, { photo: 'glockBlack' }, { photo: 'glockHolsterDot' }],
  'holosun-509t': [{ photo: 'dotClose' }, { photo: 'dotRedLit' }],
  'sig-romeo5': [{ photo: 'rifleDotStump' }, { photo: 'dotRifle' }],
  'vortex-strikefire-ii': [{ photo: 'dotHolo' }, { photo: 'scopeClose' }],
  'primary-arms-slx-1-6x24-ffp': [{ photo: 'rifleScopeClose' }, { photo: 'scopeTrees' }],
  'vortex-strike-eagle-1-8x24': [{ photo: 'scopeTrees' }, { photo: 'rifleScopeClose' }],
  'vortex-razor-hd-gen3-1-10x24': [{ photo: 'rifleScopeClose', pos: '30% 50%' }, { photo: 'sniperProne' }],
  'primary-arms-slx-1x-microprism': [{ photo: 'scopeClose' }, { photo: 'dotVest' }],
  'primary-arms-slx-3x-prism': [{ photo: 'scopeBipod' }, { photo: 'scopeTarget' }],
  'primary-arms-slx-5x-prism': [{ photo: 'scopeTarget' }, { photo: 'rifleScopeClose' }],
  'vortex-viper-pst-gen2-5-25x50': [{ photo: 'sniperProne' }, { photo: 'scopeTrees' }],
  'athlon-ares-etr-4-5-30x56': [{ photo: 'sniperMan' }, { photo: 'rifleScopeSoil' }],
  'alien-gear-cloak-tuck-iwb': [{ photo: 'glockIwb' }, { photo: 'holsterGun' }],
  'desantis-nemesis-pocket': [{ photo: 'pocketCarry' }, { photo: 'holstersTable2' }],
  'safariland-6360-als': [{ photo: 'holsterStitch' }, { photo: 'holstersTable' }],
  'american-defense-ad-recon-30mm': [{ photo: 'dotRifle' }, { photo: 'rifleScopeClose' }],
  'midwest-industries-45-offset': [{ photo: 'woodRifleA' }],
  'unity-tactical-fast-mount': [{ photo: 'woodRifleB' }],
  'ar500-level-3-plus-plate': [{ photo: 'plateCarrier' }, { photo: 'vestMan' }, { photo: 'soldierVest' }],
  'hesco-4s17-level-4-ceramic': [{ photo: 'vestMan' }, { photo: 'plateCarrier' }],
  'crye-jpc-2-plate-carrier': [{ photo: 'vestPouches' }, { photo: 'soldierVest' }],
  'ops-core-fast-sf-helmet': [{ photo: 'helmet' }, { photo: 'teamGear' }],
  'glock-19-magazine-15rd': [{ photo: 'glockParts' }],
  'federal-american-eagle-9mm-124gr': [{ photo: 'pistolAmmo' }],
}

const base = (p: Omit<Product, 'rating' | 'reviewCount' | 'stock' | 'media'> & Partial<Product>): Product => ({
  media: media[p.slug] ?? [],
  rating: 4.7,
  reviewCount: 48,
  stock: 24,
  ...p,
})

export const products: Product[] = [
  // ── Handguns ─────────────────────────────────────────────
  base({
    id: 101, slug: 'glock-19-gen5', name: 'Glock 19 Gen5', category: 'handguns', price: 549, art: 'pistol', finish: 'Black nDLC',
    badge: 'Best seller', featured: true, firearm: true, rating: 4.9, reviewCount: 312,
    short: '9mm striker-fired compact, the do-everything Glock, 15+1.',
    description: 'The Glock 19 is the pistol most other compacts are measured against: small enough to carry all day, big enough to shoot like a full-size. The Gen5 adds the nDLC-finished barrel and slide, a flared magazine well, ambidextrous slide stop levers and a smoother grip with no finger grooves.',
    features: ['Glock Marksman Barrel, nDLC finish', 'Ambidextrous slide stop levers', 'Flared magazine well', 'Ships with three 15-round magazines'],
    specs: [
      { label: 'Caliber', value: '9×19 mm' }, { label: 'Capacity', value: '15+1' }, { label: 'Barrel', value: '4.02 in' },
      { label: 'Overall length', value: '7.28 in' }, { label: 'Height', value: '5.04 in' }, { label: 'Weight (no magazine)', value: '21.0 oz' },
    ],
    variants: [{ name: 'Finish', options: ['Black nDLC', 'Flat dark earth'] }],
  }),
  base({
    id: 102, slug: 'glock-17-gen5', name: 'Glock 17 Gen5', category: 'handguns', price: 629, art: 'pistol', finish: 'Black nDLC', firearm: true,
    short: 'The original full-size 9mm for duty belts and range days, 17+1.',
    description: 'The pistol that started it all. A full-size slide and grip give a longer sight radius and a fuller hold, which is why it remains the benchmark for duty and competition use. The Gen5 frame adds the flared magwell and ambidextrous slide stop.',
    features: ['Full-size frame, 17-round capacity', 'Glock Marksman Barrel', 'Accessory rail for weapon lights', 'Ships with three 17-round magazines'],
    specs: [
      { label: 'Caliber', value: '9×19 mm' }, { label: 'Capacity', value: '17+1' }, { label: 'Barrel', value: '4.49 in' },
      { label: 'Overall length', value: '8.03 in' }, { label: 'Height', value: '5.43 in' }, { label: 'Weight (no magazine)', value: '22.2 oz' },
    ],
  }),
  base({
    id: 103, slug: 'glock-20-gen4', name: 'Glock 20 Gen4 10mm', category: 'handguns', price: 749, compareAt: 799, badge: 'Deal', art: 'pistol', finish: 'Black', firearm: true,
    short: 'Polymer-frame 10mm Auto with 15+1 for the backcountry.',
    description: 'The Glock 20 brings full-power 10mm Auto into a striker-fired frame. The big grip and dual recoil spring soak up the recoil of hot loads, which makes it a popular trail pistol where the threats have four legs.',
    features: ['Full-power 10mm Auto', 'Dual recoil spring assembly', 'Interchangeable backstraps', 'Ships with three 15-round magazines'],
    specs: [
      { label: 'Caliber', value: '10mm Auto' }, { label: 'Capacity', value: '15+1' }, { label: 'Barrel', value: '4.61 in' },
      { label: 'Overall length', value: '8.07 in' }, { label: 'Height', value: '5.47 in' }, { label: 'Weight (no magazine)', value: '27.7 oz' },
    ],
  }),
  base({
    id: 104, slug: 'glock-42', name: 'Glock 42 .380', category: 'handguns', price: 449, art: 'pistol', finish: 'Black', firearm: true, badge: 'New',
    short: 'Slim .380 ACP that is easy to rack and soft to shoot.',
    description: 'The Glock 42 is the slimmest, lightest Glock. It rides in a pocket or small-of-back holster, and the .380 ACP chambering with a light recoil spring makes it easy to rack for shooters with less hand strength.',
    features: ['Slim 0.94 in slide, easy to conceal', 'Fits pocket holsters', 'Loaded chamber indicator', 'Ships with two 6-round magazines'],
    specs: [
      { label: 'Caliber', value: '.380 ACP' }, { label: 'Capacity', value: '6+1' }, { label: 'Barrel', value: '3.25 in' },
      { label: 'Overall length', value: '5.94 in' }, { label: 'Height', value: '4.13 in' }, { label: 'Weight (no magazine)', value: '13.8 oz' },
    ],
  }),

  // ── Rifles ───────────────────────────────────────────────
  base({
    id: 201, slug: 'colt-m4-carbine', name: 'Colt M4 Carbine 5.56', category: 'rifles', price: 1349, art: 'rifle', finish: 'Black anodized', firearm: true, featured: true,
    short: '16 in carbine in the pattern the world trains on.',
    description: 'The semi-automatic carbine descended from the military M4. A 16 in chrome-lined barrel, direct-impingement gas system and collapsible stock make it the reference platform for optics, lights and slings.',
    features: ['Chrome-lined 16 in barrel', 'Six-position collapsible stock', 'Flat-top upper with Picatinny rail', 'A2 flash hider'],
    specs: [
      { label: 'Caliber', value: '5.56 NATO' }, { label: 'Barrel', value: '16 in, 1:7 twist' }, { label: 'Gas system', value: 'Direct impingement' },
      { label: 'Weight', value: '6.5 lb' }, { label: 'Muzzle', value: '1/2x28, A2 hider' }, { label: 'Stock', value: '6-position' },
    ],
  }),
  base({
    id: 202, slug: 'sig-mcx-rattler', name: 'SIG Sauer MCX Rattler 300 BLK', category: 'rifles', price: 2199, art: 'rifle', finish: 'Black', firearm: true,
    short: 'Short-barrel .300 Blackout built around a suppressor.',
    description: 'A compact, folding-stock .300 Blackout with a short-stroke gas piston action. It cycles both supersonic and subsonic loads and is designed from the start to run suppressed.',
    features: ['Short-stroke gas piston', 'Folding stock', 'Cycles subsonic and supersonic', 'Suppressor-ready muzzle'],
    specs: [
      { label: 'Caliber', value: '.300 Blackout' }, { label: 'Barrel', value: '5.5 in' }, { label: 'Gas system', value: 'Short-stroke piston' },
      { label: 'Weight', value: '5.7 lb' }, { label: 'Stock', value: 'Side-folding' }, { label: 'Magazine', value: '30-round STANAG' },
    ],
  }),
  base({
    id: 203, slug: 'ruger-precision-rifle', name: 'Ruger Precision Rifle 6.5 Creedmoor', category: 'rifles', price: 1599, art: 'rifle', finish: 'Gunmetal gray', firearm: true, badge: 'New',
    short: 'Chassis bolt gun with an adjustable stock and a 24 in barrel.',
    description: 'A precision chassis rifle with a fully adjustable folding stock, a free-floated 24 in cold hammer-forged barrel and a tool-less adjustable trigger. Built for long-range target shooting and practical rifle matches.',
    features: ['24 in cold hammer-forged barrel', 'Adjustable comb and length of pull', 'AI-pattern magazines', 'Tool-free adjustable trigger'],
    specs: [
      { label: 'Caliber', value: '6.5 Creedmoor' }, { label: 'Barrel', value: '24 in, 1:8 twist' }, { label: 'Action', value: 'Bolt, three-lug' },
      { label: 'Weight', value: '10.7 lb' }, { label: 'Trigger', value: 'Adjustable' }, { label: 'Magazine', value: '10-round' },
    ],
  }),

  // ── Dot sights ───────────────────────────────────────────
  base({
    id: 301, slug: 'trijicon-rmr-type-2', name: 'Trijicon RMR Type 2', category: 'dot-sights', price: 599, art: 'reddot', finish: 'Matte black', featured: true, badge: 'Best seller', rating: 4.8, reviewCount: 540,
    short: 'The duty-proven open reflex pistol dot, 3.25 MOA.',
    description: 'Built tough enough for slide-mounted recoil, the RMR is the most widely used pistol red dot in the world. Forged aluminum housing, a wide window and a simple two-button interface.',
    features: ['Forged 7075 aluminum housing', 'Adjustable LED brightness', 'Top-load CR2032 battery', 'RMR footprint, fits most optic-cut slides'],
    specs: [
      { label: 'Magnification', value: '1x' }, { label: 'Reticle', value: '3.25 MOA dot' }, { label: 'Footprint', value: 'RMR' },
      { label: 'Window', value: '22.5 x 16 mm' }, { label: 'Weight', value: '1.2 oz' }, { label: 'Battery', value: 'CR2032' },
    ],
    variants: [{ name: 'Reticle color', options: ['Red', 'Green'] }],
  }),
  base({
    id: 302, slug: 'holosun-509t', name: 'Holosun 509T Enclosed', category: 'dot-sights', price: 449, art: 'reddot', finish: 'Matte black', badge: 'New', featured: true,
    short: 'Enclosed emitter dot for duty pistols: rain, mud, lint.',
    description: 'An enclosed housing keeps the emitter clear in bad weather and under a cover garment. Titanium body, side battery tray and a multi-reticle system that you can switch between a dot and a circle-dot.',
    features: ['Enclosed emitter', 'Titanium housing', 'Multi-reticle: 2 MOA dot / 32 MOA ring', 'Side-load battery tray'],
    specs: [
      { label: 'Magnification', value: '1x' }, { label: 'Reticle', value: '2 MOA dot / 32 MOA ring' }, { label: 'Footprint', value: 'Trijicon RMR' },
      { label: 'Window', value: '20 x 14 mm' }, { label: 'Weight', value: '1.8 oz' }, { label: 'Battery', value: 'CR1632' },
    ],
    variants: [{ name: 'Reticle', options: ['2 MOA dot', 'Dot + 32 MOA ring'] }],
  }),
  base({
    id: 303, slug: 'sig-romeo5', name: 'SIG Sauer Romeo5', category: 'dot-sights', price: 179, art: 'reddot', finish: 'Matte black', openBox: true, compareAt: 199,
    short: 'Full-size reflex for rifles and shotguns, 2 MOA.',
    description: 'A rugged, affordable red dot for rifles and shotguns. It mounts direct to Picatinny with the included low and tall risers and runs for tens of thousands of hours on one battery.',
    features: ['Includes low and tall risers', 'Motion-activated illumination', 'IPX7 waterproof', 'Parallax free beyond 50 yd'],
    specs: [
      { label: 'Magnification', value: '1x' }, { label: 'Reticle', value: '2 MOA dot' }, { label: 'Mount', value: 'Picatinny' },
      { label: 'Window', value: '30 mm' }, { label: 'Weight', value: '5.2 oz' }, { label: 'Battery', value: 'CR2032' },
    ],
  }),
  base({
    id: 304, slug: 'vortex-strikefire-ii', name: 'Vortex Strikefire II Red/Green Dot', category: 'dot-sights', price: 219, art: 'reddot', finish: 'Flat dark earth',
    short: 'Tube-style red dot with red and green illumination, 4 MOA.',
    description: 'A rugged, straightforward red dot with a 4 MOA reticle that you can switch between red and green. Shockproof, waterproof and fogproof with an included cantilever mount.',
    features: ['Red and green dot, 10 brightness settings', 'Includes cantilever mount', 'Shockproof, waterproof, fogproof', 'Flip-up lens covers'],
    specs: [
      { label: 'Magnification', value: '1x' }, { label: 'Reticle', value: '4 MOA dot' }, { label: 'Mount', value: 'Picatinny' },
      { label: 'Objective', value: '30 mm' }, { label: 'Weight', value: '7.4 oz' }, { label: 'Battery', value: 'CR2' },
    ],
  }),

  // ── LPVO ─────────────────────────────────────────────────
  base({
    id: 401, slug: 'primary-arms-slx-1-6x24-ffp', name: 'Primary Arms SLx 1-6x24 FFP', category: 'lpvo', price: 449, art: 'lpvo', finish: 'Matte black', featured: true, rating: 4.9, reviewCount: 211,
    short: 'First focal plane 1-6x with an illuminated BDC reticle.',
    description: 'True 1x for close work with both eyes open, and a first focal plane reticle that holds correct holdovers at every power out to 600 yards.',
    features: ['Illuminated FFP reticle', 'Ballistic reticle for 5.56', 'Capped, zero-resettable turrets', 'Throw lever included'],
    specs: [
      { label: 'Magnification', value: '1–6x' }, { label: 'Focal plane', value: 'First' }, { label: 'Tube', value: '30 mm' },
      { label: 'Eye relief', value: '3.5 in' }, { label: 'Weight', value: '19 oz' }, { label: 'Click value', value: '0.5 MOA' },
    ],
  }),
  base({
    id: 402, slug: 'vortex-strike-eagle-1-8x24', name: 'Vortex Strike Eagle 1-8x24 SFP', category: 'lpvo', price: 499, art: 'lpvo', finish: 'Matte black',
    short: 'Second focal plane 1-8x with a fast, bold 1x reticle.',
    description: 'A reticle that stays the same size at every power, so it is bold at 1x and still usable at 8x for spotting and mid-range shots.',
    features: ['SFP BDC reticle', 'Illumination with 11 settings', 'Capped turrets', 'Fast-focus eyepiece'],
    specs: [
      { label: 'Magnification', value: '1–8x' }, { label: 'Focal plane', value: 'Second' }, { label: 'Tube', value: '30 mm' },
      { label: 'Eye relief', value: '3.9 in' }, { label: 'Weight', value: '20.1 oz' }, { label: 'Click value', value: '0.5 MOA' },
    ],
  }),
  base({
    id: 403, slug: 'vortex-razor-hd-gen3-1-10x24', name: 'Vortex Razor HD Gen III 1-10x24', category: 'lpvo', price: 1999, compareAt: 2299, badge: 'Deal', art: 'lpvo', finish: 'Matte black',
    short: '1-10x with a 34 mm tube and a mil reticle.',
    description: 'More reach without losing true 1x. The 34 mm tube gives plenty of elevation travel for longer shots, and the mil-based FFP reticle handles wind holds.',
    features: ['34 mm tube, FFP reticle', 'Exposed locking elevation turret', 'Illuminated reticle', 'Integrated throw lever'],
    specs: [
      { label: 'Magnification', value: '1–10x' }, { label: 'Focal plane', value: 'First' }, { label: 'Tube', value: '34 mm' },
      { label: 'Eye relief', value: '3.7 in' }, { label: 'Weight', value: '28.5 oz' }, { label: 'Click value', value: '0.1 MRAD' },
    ],
  }),

  // ── Prism ────────────────────────────────────────────────
  base({
    id: 501, slug: 'primary-arms-slx-1x-microprism', name: 'Primary Arms SLx 1x MicroPrism', category: 'prism-scopes', price: 279, art: 'prism', finish: 'Matte black',
    short: 'Etched reticle 1x prism that still works with a dead battery.',
    description: 'An etched glass reticle means you always have an aiming point, even with no illumination. A good fit for shooters with astigmatism who see a starburst in red dots.',
    features: ['Etched reticle, works unpowered', 'Astigmatism friendly', 'Diopter adjustment', 'Low and lower-third mounts'],
    specs: [
      { label: 'Magnification', value: '1x' }, { label: 'Reticle', value: 'Etched ACSS' }, { label: 'Eye relief', value: '2.6 in' },
      { label: 'Weight', value: '7.8 oz' }, { label: 'Click value', value: '0.5 MOA' }, { label: 'Battery', value: 'CR2032' },
    ],
  }),
  base({
    id: 502, slug: 'primary-arms-slx-3x-prism', name: 'Primary Arms SLx 3x32 Prism', category: 'prism-scopes', price: 299, art: 'prism', finish: 'Flat dark earth', openBox: true, compareAt: 329,
    short: 'Compact 3x prism with a BDC for 5.56.',
    description: 'Fixed 3x magnification in a short, light body. The BDC reticle gives holdovers out to 600 yards and the illumination is easy on the eyes at dusk.',
    features: ['BDC holdovers to 600 yd', 'Illuminated reticle', 'Shake-awake', 'Includes spacer kit'],
    specs: [
      { label: 'Magnification', value: '3x' }, { label: 'Objective', value: '32 mm' }, { label: 'Eye relief', value: '2.8 in' },
      { label: 'Weight', value: '13.1 oz' }, { label: 'Click value', value: '0.5 MOA' }, { label: 'Battery', value: 'CR2032' },
    ],
  }),
  base({
    id: 503, slug: 'primary-arms-slx-5x-prism', name: 'Primary Arms SLx 5x36 Prism', category: 'prism-scopes', price: 349, art: 'prism', finish: 'Matte black',
    short: '5x prism for mid-range work with a wide field of view.',
    description: 'A wide field of view for a 5x optic keeps you aware of what is around your target. Top mount a micro dot for a complete close-to-mid setup.',
    features: ['Top rail for a micro dot', 'Wide field of view', 'Etched BDC', 'Diopter adjust'],
    specs: [
      { label: 'Magnification', value: '5x' }, { label: 'Objective', value: '36 mm' }, { label: 'Eye relief', value: '2.6 in' },
      { label: 'Weight', value: '15.0 oz' }, { label: 'Click value', value: '0.5 MOA' }, { label: 'Battery', value: 'CR2032' },
    ],
  }),

  // ── Riflescopes ──────────────────────────────────────────
  base({
    id: 601, slug: 'vortex-viper-pst-gen2-5-25x50', name: 'Vortex Viper PST Gen II 5-25x50 FFP', category: 'riflescopes', price: 1099, art: 'longscope', finish: 'Matte black', featured: true,
    short: 'FFP mil scope with a zero stop and tactile turrets.',
    description: 'A first focal plane precision scope with a mil reticle that stays correct at any power, tactile turrets and a zero stop for fast returns to zero.',
    features: ['Zero stop elevation turret', 'Side parallax adjustment', 'FFP mil-based reticle, illuminated', 'Sunshade included'],
    specs: [
      { label: 'Magnification', value: '5–25x' }, { label: 'Objective', value: '50 mm' }, { label: 'Tube', value: '30 mm' },
      { label: 'Elevation travel', value: '25 MRAD' }, { label: 'Weight', value: '30 oz' }, { label: 'Click value', value: '0.1 MRAD' },
    ],
  }),
  base({
    id: 602, slug: 'athlon-ares-etr-4-5-30x56', name: 'Athlon Ares ETR 4.5-30x56 FFP', category: 'riflescopes', price: 1199, art: 'longscope', finish: 'Matte black', badge: 'New',
    short: 'Extreme-range FFP scope with a 56 mm objective.',
    description: 'For competition and extended-range hunting. A 56 mm objective gathers light at dawn and dusk, and the turrets are built for repeatable, trackable adjustments.',
    features: ['56 mm objective', 'FFP illuminated reticle', '34 mm tube', 'Zero stop turrets'],
    specs: [
      { label: 'Magnification', value: '4.5–30x' }, { label: 'Objective', value: '56 mm' }, { label: 'Tube', value: '34 mm' },
      { label: 'Elevation travel', value: '32 MRAD' }, { label: 'Weight', value: '37 oz' }, { label: 'Click value', value: '0.1 MRAD' },
    ],
  }),

  // ── Holsters ─────────────────────────────────────────────
  base({
    id: 701, slug: 'alien-gear-cloak-tuck-iwb', name: 'Alien Gear Cloak Tuck IWB Holster', category: 'holsters', price: 79, art: 'holster', finish: 'Black', featured: true,
    short: 'Inside-the-waistband holster with a hybrid shell for all-day comfort.',
    description: 'Holds the gun tight to your body and pushes the grip in, so it prints less under a shirt. Adjustable for ride height, cant and retention.',
    features: ['Fits optic-cut slides', 'Adjustable retention', 'Tuckable design', 'Fits belts up to 1.75 in'],
    specs: [
      { label: 'Material', value: 'Kydex shell, neoprene backer' }, { label: 'Carry', value: 'IWB' }, { label: 'Clip', value: 'Steel, 1.5 in' },
      { label: 'Fits', value: 'Glock 19 / 17 / 19X' }, { label: 'Hand', value: 'Right or left' },
    ],
    variants: [{ name: 'Hand', options: ['Right', 'Left'] }],
  }),
  base({
    id: 702, slug: 'desantis-nemesis-pocket', name: 'DeSantis Nemesis Pocket Holster', category: 'holsters', price: 39, art: 'holster', finish: 'Black', badge: 'New',
    short: 'Pocket holster that keeps the gun upright and covers the trigger.',
    description: 'A grippy outer shell keeps the holster in the pocket while you draw, and the shape breaks up the outline so it reads as a wallet.',
    features: ['Covers trigger guard fully', 'Suede-like outer shell', 'Printing shield', 'Front or rear pocket'],
    specs: [
      { label: 'Material', value: 'Nylon' }, { label: 'Carry', value: 'Front or back pocket' },
      { label: 'Fits', value: 'Glock 42' }, { label: 'Hand', value: 'Ambidextrous' },
    ],
  }),
  base({
    id: 703, slug: 'safariland-6360-als', name: 'Safariland 6360 ALS Duty Holster', category: 'holsters', price: 149, art: 'holster', finish: 'Black',
    short: 'Level III retention duty holster for light-bearing pistols.',
    description: 'The most widely issued duty holster, with a hood and ALS locking system for secure retention. Takes most compact weapon lights.',
    features: ['Level III retention', 'Light-bearing', 'Belt slide and drop-leg options', 'Optic cut'],
    specs: [
      { label: 'Material', value: 'SafariLaminate' }, { label: 'Carry', value: 'OWB duty' }, { label: 'Retention', value: 'Level III' },
      { label: 'Fits', value: 'Glock 17 / 19' },
    ],
  }),

  // ── Mounts ───────────────────────────────────────────────
  base({
    id: 801, slug: 'american-defense-ad-recon-30mm', name: 'American Defense AD-RECON 30 mm Mount', category: 'mounts', price: 129, art: 'mount', finish: 'Black anodized',
    short: 'One-piece quick-detach mount for 30 mm scopes.',
    description: 'Machined from a single block of aluminum with a quick-detach lever that returns to zero.',
    features: ['One piece, 7075 aluminum', 'Quick-detach lever', 'Torque values engraved', 'Multiple height options'],
    specs: [{ label: 'Tube', value: '30 mm' }, { label: 'Height', value: '1.93 in' }, { label: 'Weight', value: '7 oz' }],
    variants: [{ name: 'Tube', options: ['30 mm', '34 mm'] }],
  }),
  base({
    id: 802, slug: 'midwest-industries-45-offset', name: 'Midwest Industries 45° Offset Mount', category: 'mounts', price: 49, art: 'mount', finish: 'Black anodized', openBox: true, compareAt: 59,
    short: 'Offset mount for a backup dot next to your scope.',
    description: 'Roll the rifle 45° for a close-range dot without leaving your magnified optic.',
    features: ['RMR plate', 'Clamps to Picatinny', 'Low profile'],
    specs: [{ label: 'Angle', value: '45°' }, { label: 'Footprint', value: 'RMR' }, { label: 'Weight', value: '1.4 oz' }],
  }),
  base({
    id: 803, slug: 'unity-tactical-fast-mount', name: 'Unity Tactical FAST Mount', category: 'mounts', price: 39, art: 'mount', finish: 'Black anodized',
    short: 'Riser that puts a reflex sight at lower-third co-witness.',
    description: 'Lift your dot to a natural head position on an AR-pattern rifle.',
    features: ['Lower-third co-witness', 'Quick-detach lever', 'Fits most full-size reflex sights'],
    specs: [{ label: 'Height', value: '1.7 in' }, { label: 'Mount', value: 'Picatinny QD' }],
  }),

  // ── Armor ────────────────────────────────────────────────
  base({
    id: 1001, slug: 'ar500-level-3-plus-plate', name: 'AR500 Armor Level III+ Plate', category: 'armor', price: 189, art: 'plate', finish: 'Black polyurea', featured: true, badge: 'New',
    short: 'Standalone 10x12 rifle plate, shooter\'s cut, single curve.',
    description: 'A standalone Level III+ plate coated in polyurea to cut spall and survive drops. Shooter\'s cut corners keep the stock clear when you shoulder a rifle.',
    features: ['Standalone, no soft armor needed', 'Rated against common rifle threats', 'Polyurea coating reduces spall', 'Shooter\'s cut, single curve'],
    specs: [{ label: 'Protection', value: 'Level III+ standalone' }, { label: 'Size', value: '10 x 12 in' }, { label: 'Curve', value: 'Single' }],
    variants: [{ name: 'Size', options: ['10 x 12 in', '11 x 14 in'] }],
  }),
  base({
    id: 1002, slug: 'hesco-4s17-level-4-ceramic', name: 'Hesco 4s17 Level IV Ceramic Plate', category: 'armor', price: 329, art: 'plate', finish: 'Black',
    short: 'Ceramic composite plate for armor-piercing threats.',
    description: 'A Level IV ceramic plate on a polyethylene backer. Heavier than steel-faced plates but rated to stop armor-piercing rifle rounds.',
    features: ['Ceramic strike face', 'Multi-hit tested', 'Multi-curve for comfort', 'Ships with a padded cover'],
    specs: [{ label: 'Protection', value: 'Level IV' }, { label: 'Size', value: '10 x 12 in' }, { label: 'Curve', value: 'Multi' }],
  }),
  base({
    id: 1003, slug: 'crye-jpc-2-plate-carrier', name: 'Crye Precision JPC 2.0 Plate Carrier', category: 'armor', price: 299, art: 'carrier', finish: 'Multicam', featured: true,
    short: 'Low-profile carrier with laser-cut MOLLE and a quick-release cummerbund.',
    description: 'A slick, low-profile carrier that holds 10x12 or 11x14 plates. Laser-cut MOLLE front and back, an elastic cummerbund with side plate pockets, and padded shoulders for long days.',
    features: ['Fits standard-size plates', 'Laser-cut MOLLE front and back', 'Quick-release cummerbund', 'Loop panel for ID and patches'],
    specs: [{ label: 'Material', value: '500D Cordura' }, { label: 'Plates', value: '10x12 / 11x14' }],
    variants: [{ name: 'Color', options: ['Multicam', 'Ranger green', 'Black', 'Coyote'] }],
  }),
  base({
    id: 1004, slug: 'ops-core-fast-sf-helmet', name: 'Ops-Core FAST SF High-Cut Helmet', category: 'armor', price: 799, art: 'helmet', finish: 'Ranger green',
    short: 'Level IIIA high-cut helmet with rails and NVG shroud.',
    description: 'A high-cut ballistic helmet that leaves room for electronic hearing protection. Rails for lights and comms, a night vision shroud, and a dial-fit suspension.',
    features: ['Level IIIA ballistic shell', 'Rails and NVG shroud', 'Dial-fit suspension with pads', 'High cut for headsets'],
    specs: [{ label: 'Protection', value: 'NIJ Level IIIA' }, { label: 'Cut', value: 'High' }],
    variants: [{ name: 'Size', options: ['M', 'L', 'XL'] }],
  }),
  // ── Gear ─────────────────────────────────────────────────
  base({
    id: 1101, slug: 'glock-19-magazine-15rd', name: 'Glock 19 Magazine, 15 rd', category: 'gear', price: 34, art: 'magazine', finish: 'Black',
    short: 'Factory 15-round magazine with a steel-reinforced body.',
    description: 'Factory magazine for the Glock 19 (also fits the Glock 17, 19X and 45). Steel-reinforced polymer body, anti-tilt follower and a numbered witness window.',
    features: ['Steel-reinforced body', 'Anti-tilt follower', 'Numbered witness holes'],
    specs: [{ label: 'Capacity', value: '15 rounds' }, { label: 'Fits', value: 'Glock 19 / 19X / 17 / 45' }],
  }),
  base({
    id: 1102, slug: 'federal-american-eagle-9mm-124gr', name: 'Federal American Eagle 9mm, 124 gr FMJ', category: 'gear', price: 22, art: 'ammo', finish: 'Brass',
    short: 'Brass-cased 124 gr FMJ for practice and zeroing.',
    description: 'Clean-burning, brass-cased practice ammunition. Ships to your door where local law allows.',
    features: ['Reloadable brass cases', 'Clean-burning powder', 'Consistent velocity'],
    specs: [{ label: 'Caliber', value: '9mm Luger' }, { label: 'Bullet', value: '124 gr FMJ' }, { label: 'Count', value: '50 rounds' }],
    variants: [{ name: 'Box', options: ['50 rounds', '1,000 rounds'] }],
  }),
]

export const reviews = [
  { id: 1, product: 'Vortex Viper PST Gen II 5-25x50 FFP', productSlug: 'vortex-viper-pst-gen2-5-25x50', art: 'sniperProne', name: 'Faraz A.', rating: 5, text: 'Tracked a full box test at 100 yards and came back to zero every time. The glass holds up well against scopes at twice the price.' },
  { id: 2, product: 'Holosun 509T Enclosed', productSlug: 'holosun-509t', art: 'handGun', name: 'Daniel R.', rating: 5, text: 'Carried it through a wet week of training. No lint or rain on the emitter, dot never fogged, never lost zero.' },
  { id: 3, product: 'Glock 19 Gen5', productSlug: 'glock-19-gen5', art: 'glockLight', name: 'Hamza K.', rating: 5, text: 'Easiest gun to conceal I have owned that still shoots like a full-size. The trigger is better than my old duty pistol.' },
  { id: 4, product: 'Primary Arms SLx 1-6x24 FFP', productSlug: 'primary-arms-slx-1-6x24-ffp', art: 'rifleScopeClose', name: 'Marcus T.', rating: 5, text: 'True 1x with both eyes open, and the dot is bright enough in full sun. Holdovers matched my dope out to 500.' },
  { id: 5, product: 'Primary Arms SLx 1x MicroPrism', productSlug: 'primary-arms-slx-1x-microprism', art: 'scopeTrees', name: 'Sana M.', rating: 4, text: 'I have astigmatism and every red dot looked like a smudge. The etched reticle is sharp. Wish the eye relief was a bit longer.' },
  { id: 6, product: 'Alien Gear Cloak Tuck IWB Holster', productSlug: 'alien-gear-cloak-tuck-iwb', art: 'holsterGun', name: 'Owen P.', rating: 5, text: 'The claw actually works. With a fitted tee nobody at the office has noticed in three months.' },
  { id: 7, product: 'Colt M4 Carbine 5.56', productSlug: 'colt-m4-carbine', art: 'rifleLog', name: 'Imran S.', rating: 5, text: 'Eight hundred rounds with mixed ammo and zero malfunctions. Soft recoil from the mid-length gas.' },
  { id: 8, product: 'Glock 42 .380', productSlug: 'glock-42', art: 'pocketCarry', name: 'Leah W.', rating: 5, text: 'My hands are weak from arthritis and this is the first pistol I can rack without fighting it.' },
]

export const posts = [
  {
    slug: 'choosing-your-first-red-dot',
    title: 'Choosing your first pistol red dot',
    excerpt: 'Open or enclosed, dot size, footprint and battery — what actually matters on a carry gun.',
    date: '2026-10-28', readTime: 7, art: 'handGun', tag: 'Optics',
    body: [
      'Start with the footprint your slide is cut for. A dot that needs an adapter plate sits higher, and every millimeter of height makes co-witnessing harder.',
      'Open emitters are smaller and lighter. Enclosed emitters keep rain, mud and lint off the LED, which matters for a gun carried under clothing every day.',
      'For most people a 3 MOA dot is the right size. It is precise enough for 25 yards and still easy to find under stress.',
      'Finally, look at battery access. A top-load or side-load battery lets you change it without taking the optic off and losing zero.',
    ],
  },
  {
    slug: 'iwb-vs-appendix',
    title: 'IWB at 4 o\'clock or appendix: an honest comparison',
    excerpt: 'Draw speed, comfort when sitting, and concealment for different body types.',
    date: '2026-10-14', readTime: 9, art: 'holsterGun', tag: 'Carry',
    body: [
      'Strong-side IWB is comfortable for most people and easy to learn. It prints more when you bend forward because the grip moves away from the body.',
      'Appendix carry is faster to draw and easier to defend, but comfort when sitting depends a lot on body shape and holster design.',
      'Whichever you choose, the holster must fully cover the trigger guard and stay in place when the gun comes out.',
    ],
  },
  {
    slug: 'lpvo-ffp-or-sfp',
    title: 'LPVO: first or second focal plane?',
    excerpt: 'Why the focal plane changes how you use the reticle at different powers.',
    date: '2026-09-30', readTime: 6, art: 'scopeTrees', tag: 'Optics',
    body: [
      'In a first focal plane scope the reticle grows and shrinks with magnification, so holdovers stay correct at every power.',
      'In a second focal plane scope the reticle stays the same size. It is bolder at 1x, but holdovers are only correct at one magnification, usually the highest.',
      'If you shoot at varied distances and use the reticle for holds, choose first focal plane. If you mostly use 1x and want a bold aiming point, second focal plane is simpler.',
    ],
  },
  {
    slug: 'zeroing-at-50-yards',
    title: 'Zeroing a carbine at 50 yards',
    excerpt: 'A practical zero that keeps you within a few inches out to 250 yards.',
    date: '2026-09-12', readTime: 5, art: 'sniperProne', tag: 'Training',
    body: [
      'A 50 yard zero on a 5.56 carbine crosses the line of sight again at about 200 yards, keeping your impacts within a few inches from 0 to 250.',
      'Shoot three-shot groups from a stable rest, adjust from the center of each group, and confirm at 100 yards when you can.',
      'Write your zero and the ammunition you used on a strip of tape on the stock.',
    ],
  },
]
