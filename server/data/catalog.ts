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


// Gallery for each product: real photography (keys in utils/media.ts) and 3D renders (public/renders).
const media: Record<string, Media[]> = {
  'vale-9-compact': [{ photo: 'pistolBlack' }, { photo: 'pistolMag' }, { render: 'pistol' }],
  'vale-9-duty': [{ photo: 'pistolGray' }, { photo: 'pistolBlack2' }],
  'ridgeline-10': [{ photo: 'pistolWood' }, { photo: 'pistolAmmo' }],
  'wren-380-micro': [{ photo: 'pistolBlack2' }, { photo: 'pocketCarry' }],
  'talon-556-carbine': [{ photo: 'rifleLog' }, { photo: 'camoRifle' }],
  'talon-300-blk': [{ photo: 'tacticalBlack', pos: '50% 35%' }, { photo: 'manRifle' }],
  'longacre-65': [{ photo: 'rifleScopeSoil' }, { photo: 'sniperMan' }],
  'ember-micro-reflex': [{ render: 'reddot' }, { photo: 'handGun' }],
  'ember-enclosed-ex': [{ render: 'reddot-enclosed' }, { render: 'reddot' }],
  'lantern-1x26': [{ render: 'reddot-fde' }, { render: 'reddot' }],
  'lantern-1x32-tube': [{ render: 'prism' }, { render: 'reddot' }],
  'crestline-1-6-ffp': [{ photo: 'rifleScopeClose' }, { photo: 'scopeTrees' }],
  'crestline-1-8-sfp': [{ photo: 'scopeTrees' }, { photo: 'rifleScopeClose' }],
  'crestline-1-10-ffp': [{ photo: 'rifleScopeClose', pos: '30% 50%' }, { photo: 'sniperProne' }],
  'flint-1x20-micro-prism': [{ render: 'prism' }],
  'flint-3x30': [{ render: 'prism-fde' }, { render: 'prism' }],
  'flint-5x': [{ render: 'prism' }, { photo: 'rifleScopeClose' }],
  'meridian-4-20x50': [{ photo: 'sniperProne' }, { photo: 'scopeTrees' }],
  'meridian-5-30x56': [{ photo: 'sniperMan' }, { photo: 'rifleScopeSoil' }],
  'shadowline-iwb': [{ photo: 'holsterGun' }, { photo: 'holsterBench' }],
  'backfield-pocket': [{ photo: 'pocketCarry' }, { photo: 'holstersTable2' }],
  'keel-owb-duty': [{ photo: 'holsterStitch' }, { photo: 'holstersTable' }],
  'spine-lpvo-mount': [{ render: 'mount' }, { photo: 'rifleScopeClose' }],
  'offset-45-mount': [{ render: 'mount' }],
  'riser-absolute': [{ render: 'mount' }],
  'bastion-l3-plate': [{ render: 'plate' }, { render: 'plate-2' }, { photo: 'soldierVest' }],
  'bastion-l4-ceramic': [{ render: 'plate-2' }, { render: 'plate' }],
  'rampart-plate-carrier': [{ photo: 'vestPouches' }, { photo: 'soldierVest' }],
  'vigil-ballistic-helmet': [{ photo: 'helmet' }, { photo: 'teamGear' }],
  'vale-9-magazine': [{ photo: 'pistolMag', pos: '70% 50%' }],
  'range-ammo-9mm': [{ photo: 'pistolAmmo' }],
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
    id: 101, slug: 'vale-9-compact', name: 'Vale 9 Compact', category: 'handguns', price: 549, art: 'pistol', finish: 'Black nitride',
    badge: 'Best seller', featured: true, firearm: true, rating: 4.9, reviewCount: 312,
    short: '9mm striker-fired compact, optic-ready slide, 15+1.',
    description: 'A carry pistol sized to disappear under a T-shirt and shoot like a full-size. The slide is cut for a micro dot from the factory, the grip texture holds in sweat and rain, and the flat-face trigger breaks clean at about 5 lb.',
    features: ['Optic-ready slide, RMSc footprint', 'Flat-face trigger, 5.0 lb break', 'Front and rear slide serrations', 'Ships with two 15-round magazines'],
    specs: [
      { label: 'Caliber', value: '9mm Luger' }, { label: 'Capacity', value: '15+1' }, { label: 'Barrel', value: '3.9 in' },
      { label: 'Overall length', value: '7.1 in' }, { label: 'Weight (empty)', value: '22.4 oz' }, { label: 'Sights', value: 'Steel, tritium front' },
    ],
    variants: [{ name: 'Finish', options: ['Black nitride', 'Flat dark earth', 'OD green'] }],
  }),
  base({
    id: 102, slug: 'vale-9-duty', name: 'Vale 9 Duty', category: 'handguns', price: 629, art: 'pistol', finish: 'Black nitride', firearm: true,
    short: 'Full-size 9mm for duty belts and long range days, 17+1.',
    description: 'The full-size frame adds a longer sight radius and a fuller grip for shooters with big hands. Built for duty holsters with a weapon light rail that takes most compact lights.',
    features: ['Full-size grip with interchangeable backstraps', 'Three-slot accessory rail', 'Optic-ready slide, RMR footprint', 'Ships with three 17-round magazines'],
    specs: [
      { label: 'Caliber', value: '9mm Luger' }, { label: 'Capacity', value: '17+1' }, { label: 'Barrel', value: '4.5 in' },
      { label: 'Overall length', value: '7.9 in' }, { label: 'Weight (empty)', value: '25.8 oz' }, { label: 'Sights', value: 'Steel, suppressor height' },
    ],
  }),
  base({
    id: 103, slug: 'ridgeline-10', name: 'Ridgeline 10mm', category: 'handguns', price: 899, compareAt: 999, badge: 'Deal', art: 'pistol', finish: 'Stainless two-tone', firearm: true,
    short: 'Hammer-fired 10mm with a steel frame for backcountry carry.',
    description: 'Steel frame weight soaks up recoil from full-power 10mm loads. Made for the trail where the threats have four legs, and for anyone who simply likes a heavy, flat-shooting gun.',
    features: ['Steel frame, forged slide', 'Single-action trigger, 4 lb break', 'Fiber-optic front sight', 'Ships with two 15-round magazines'],
    specs: [
      { label: 'Caliber', value: '10mm Auto' }, { label: 'Capacity', value: '15+1' }, { label: 'Barrel', value: '5.0 in' },
      { label: 'Overall length', value: '8.6 in' }, { label: 'Weight (empty)', value: '38.0 oz' }, { label: 'Sights', value: 'Fiber front, U-notch rear' },
    ],
  }),
  base({
    id: 104, slug: 'wren-380-micro', name: 'Wren .380 Micro', category: 'handguns', price: 399, art: 'pistol', finish: 'Black nitride', firearm: true, badge: 'New',
    short: 'Pocket-size .380 that is easy to rack and soft to shoot.',
    description: 'The Wren is our answer to deep concealment. It rides in a front or back pocket holster, and the low-tension recoil spring makes it easy to rack for shooters with less hand strength.',
    features: ['Easy-rack recoil system', 'Fits our Backfield pocket holster', 'Loaded chamber indicator', 'Ships with 8- and 10-round magazines'],
    specs: [
      { label: 'Caliber', value: '.380 ACP' }, { label: 'Capacity', value: '10+1' }, { label: 'Barrel', value: '3.0 in' },
      { label: 'Overall length', value: '5.9 in' }, { label: 'Weight (empty)', value: '15.2 oz' }, { label: 'Sights', value: 'Steel, white dot' },
    ],
  }),

  // ── Rifles ───────────────────────────────────────────────
  base({
    id: 201, slug: 'talon-556-carbine', name: 'Talon 556 Carbine', category: 'rifles', price: 1149, art: 'rifle', finish: 'Black anodized', firearm: true, featured: true,
    short: '16 in mid-length carbine with a free-float M-LOK handguard.',
    description: 'A do-everything carbine with a cold hammer-forged barrel and a mid-length gas system that runs soft. Pair it with a Crestline LPVO and it covers 10 to 500 yards.',
    features: ['Cold hammer-forged chrome-lined barrel', '15 in free-float M-LOK rail', 'Ambidextrous safety and charging handle', 'Two-stage trigger, 4.5 lb'],
    specs: [
      { label: 'Caliber', value: '5.56 NATO' }, { label: 'Barrel', value: '16 in, 1:7 twist' }, { label: 'Gas system', value: 'Mid-length' },
      { label: 'Weight', value: '6.4 lb' }, { label: 'Muzzle', value: '1/2x28, A2 brake' }, { label: 'Stock', value: '6-position' },
    ],
  }),
  base({
    id: 202, slug: 'talon-300-blk', name: 'Talon 300 BLK', category: 'rifles', price: 1249, art: 'rifle', finish: 'Flat dark earth', firearm: true,
    short: '10.5 in pistol-length build tuned for suppressed fire.',
    description: 'Short, quiet and handy. The Talon 300 BLK cycles both supersonic and subsonic loads and is built around a suppressor from day one.',
    features: ['Adjustable gas block', 'Cycles subsonic and supersonic', 'Suppressor-ready 5/8x24 thread', '10 in M-LOK rail'],
    specs: [
      { label: 'Caliber', value: '.300 Blackout' }, { label: 'Barrel', value: '10.5 in, 1:7 twist' }, { label: 'Gas system', value: 'Pistol, adjustable' },
      { label: 'Weight', value: '5.9 lb' }, { label: 'Muzzle', value: '5/8x24' }, { label: 'Brace', value: 'Folding' },
    ],
  }),
  base({
    id: 203, slug: 'longacre-65', name: 'Longacre 6.5 Precision', category: 'rifles', price: 1899, art: 'rifle', finish: 'Cerakote tungsten', firearm: true, badge: 'New',
    short: 'Chassis bolt gun with a sub-MOA guarantee at 100 yards.',
    description: 'A precision chassis rifle with a fully adjustable stock, a 24 in heavy-profile barrel and a sub-MOA accuracy guarantee with match ammunition.',
    features: ['Sub-MOA accuracy guarantee', 'Adjustable comb and length of pull', 'AICS pattern magazines', '20 MOA Picatinny rail'],
    specs: [
      { label: 'Caliber', value: '6.5 Creedmoor' }, { label: 'Barrel', value: '24 in, 1:8 twist' }, { label: 'Action', value: 'Three-lug bolt' },
      { label: 'Weight', value: '11.2 lb' }, { label: 'Trigger', value: '1.5–4 lb adjustable' }, { label: 'Magazine', value: '10-round AICS' },
    ],
  }),

  // ── Dot sights ───────────────────────────────────────────
  base({
    id: 301, slug: 'ember-micro-reflex', name: 'Ember Micro Reflex', category: 'dot-sights', price: 249, art: 'reddot', finish: 'Matte black', featured: true, badge: 'Best seller', rating: 4.8, reviewCount: 540,
    short: 'Open micro dot for concealed carry pistols, 3 MOA.',
    description: 'Low enough to co-witness with standard-height sights and tough enough to survive slide-mounted recoil. Motion wake turns it on the moment you pick up the gun.',
    features: ['Motion wake, 50,000 hr battery life', 'Top-load battery, no re-zero', '10 brightness settings, 2 night vision', 'Fits RMSc-cut slides'],
    specs: [
      { label: 'Magnification', value: '1x' }, { label: 'Reticle', value: '3 MOA dot' }, { label: 'Footprint', value: 'RMSc' },
      { label: 'Window', value: '22 x 16 mm' }, { label: 'Weight', value: '1.1 oz' }, { label: 'Battery', value: 'CR1632' },
    ],
    variants: [{ name: 'Reticle color', options: ['Red', 'Green'] }],
  }),
  base({
    id: 302, slug: 'ember-enclosed-ex', name: 'Ember Enclosed EX', category: 'dot-sights', price: 329, art: 'reddot', finish: 'Matte black', badge: 'New', featured: true,
    short: 'Enclosed emitter dot for duty pistols — rain, mud, lint.',
    description: 'An enclosed housing keeps the emitter clear in bad weather and inside a cover garment. 7075 aluminum body, stainless mounting plate, and a window wide enough for fast pickup.',
    features: ['Enclosed emitter', '7075 aluminum housing', 'Side-load battery tray', 'Ships with RMR and ACRO plates'],
    specs: [
      { label: 'Magnification', value: '1x' }, { label: 'Reticle', value: '2 MOA dot / 32 MOA ring' }, { label: 'Footprint', value: 'ACRO / RMR' },
      { label: 'Window', value: '22 x 19 mm' }, { label: 'Weight', value: '1.9 oz' }, { label: 'Battery', value: 'CR2032' },
    ],
    variants: [{ name: 'Reticle', options: ['2 MOA dot', 'Dot + 32 MOA ring'] }],
  }),
  base({
    id: 303, slug: 'lantern-1x26', name: 'Lantern 1x26 Reflex', category: 'dot-sights', price: 179, art: 'reddot', finish: 'Matte black', openBox: true, compareAt: 199,
    short: 'Full-size reflex for rifles and shotguns with a 26 mm window.',
    description: 'A big, clear window for rifles and shotguns. Mounts direct to Picatinny with the included riser, or offset with our 45° mount.',
    features: ['Includes low and 1.41 in riser', 'Parallax free beyond 50 yd', 'Waterproof IPX7', 'Motion wake'],
    specs: [
      { label: 'Magnification', value: '1x' }, { label: 'Reticle', value: '3 MOA dot' }, { label: 'Mount', value: 'Picatinny' },
      { label: 'Window', value: '26 mm' }, { label: 'Weight', value: '3.4 oz' }, { label: 'Battery', value: 'CR2032' },
    ],
  }),
  base({
    id: 304, slug: 'lantern-1x32-tube', name: 'Lantern 1x32 Tube', category: 'dot-sights', price: 219, art: 'reddot', finish: 'Flat dark earth',
    short: 'Tube dot with 32 mm objective and multi-reticle.',
    description: 'A tube-style red dot with four switchable reticles, from a precise 2 MOA dot to a 65 MOA circle-dot for fast close work.',
    features: ['Four switchable reticles', 'Flip-up lens covers', 'Absolute and lower-third mounts', 'Shake-to-wake'],
    specs: [
      { label: 'Magnification', value: '1x' }, { label: 'Reticle', value: 'Multi, 2/65 MOA' }, { label: 'Mount', value: 'Picatinny' },
      { label: 'Objective', value: '32 mm' }, { label: 'Weight', value: '6.2 oz' }, { label: 'Battery', value: 'CR2032' },
    ],
  }),

  // ── LPVO ─────────────────────────────────────────────────
  base({
    id: 401, slug: 'crestline-1-6-ffp', name: 'Crestline 1-6 FFP', category: 'lpvo', price: 499, art: 'lpvo', finish: 'Matte black', featured: true, rating: 4.9, reviewCount: 211,
    short: 'First focal plane 1-6x with a daylight-bright center dot.',
    description: 'True 1x for close work with both eyes open, and a first focal plane reticle that holds correct holdovers at every power out to 600 yards.',
    features: ['Daylight-bright illumination', 'FFP BDC reticle for 5.56', 'Locking, zero-reset turrets', 'Throw lever included'],
    specs: [
      { label: 'Magnification', value: '1–6x' }, { label: 'Focal plane', value: 'First' }, { label: 'Tube', value: '30 mm' },
      { label: 'Eye relief', value: '3.5 in' }, { label: 'Weight', value: '18.9 oz' }, { label: 'Click value', value: '0.2 MRAD' },
    ],
  }),
  base({
    id: 402, slug: 'crestline-1-8-sfp', name: 'Crestline 1-8 SFP', category: 'lpvo', price: 449, art: 'lpvo', finish: 'Matte black',
    short: 'Second focal plane 1-8x with a fat, fast 1x reticle.',
    description: 'A reticle that stays the same size at every power, so it is bold at 1x and still usable at 8x for spotting and mid-range shots.',
    features: ['SFP horseshoe reticle', '11 illumination settings', 'Capped turrets', 'Fast-focus eyepiece'],
    specs: [
      { label: 'Magnification', value: '1–8x' }, { label: 'Focal plane', value: 'Second' }, { label: 'Tube', value: '30 mm' },
      { label: 'Eye relief', value: '3.6 in' }, { label: 'Weight', value: '19.6 oz' }, { label: 'Click value', value: '0.5 MOA' },
    ],
  }),
  base({
    id: 403, slug: 'crestline-1-10-ffp', name: 'Crestline 1-10 FFP', category: 'lpvo', price: 699, compareAt: 799, badge: 'Deal', art: 'lpvo', finish: 'Matte black',
    short: '1-10x with a 34 mm tube and a mil-grid reticle.',
    description: 'More reach without losing true 1x. The 34 mm tube gives more elevation travel for longer shots, and the mil-grid reticle handles wind holds.',
    features: ['34 mm tube, 30 MRAD travel', 'Mil-grid FFP reticle', 'Exposed locking elevation turret', 'Integrated throw lever'],
    specs: [
      { label: 'Magnification', value: '1–10x' }, { label: 'Focal plane', value: 'First' }, { label: 'Tube', value: '34 mm' },
      { label: 'Eye relief', value: '3.5 in' }, { label: 'Weight', value: '22.3 oz' }, { label: 'Click value', value: '0.1 MRAD' },
    ],
  }),

  // ── Prism ────────────────────────────────────────────────
  base({
    id: 501, slug: 'flint-1x20-micro-prism', name: 'Flint 1x20 Micro Prism', category: 'prism-scopes', price: 279, art: 'prism', finish: 'Matte black',
    short: 'Etched reticle 1x prism — works with the battery dead.',
    description: 'An etched glass reticle means you always have an aiming point, even with no illumination. A great fit for shooters with astigmatism who see a starburst in red dots.',
    features: ['Etched reticle, works unpowered', 'Astigmatism friendly', 'Diopter adjustment', 'Low and lower-third mounts'],
    specs: [
      { label: 'Magnification', value: '1x' }, { label: 'Reticle', value: 'Etched circle-dot' }, { label: 'Eye relief', value: '2.6 in' },
      { label: 'Weight', value: '7.8 oz' }, { label: 'Click value', value: '0.5 MOA' }, { label: 'Battery', value: 'CR2032' },
    ],
  }),
  base({
    id: 502, slug: 'flint-3x30', name: 'Flint 3x30 Prism', category: 'prism-scopes', price: 299, art: 'prism', finish: 'Flat dark earth', openBox: true, compareAt: 329,
    short: 'Compact 3x prism with a BDC for 5.56 and 7.62x39.',
    description: 'Fixed 3x magnification in a short, light body. The BDC reticle gives holdovers out to 600 yards, and the green illumination is easy on the eyes at dusk.',
    features: ['BDC to 600 yd', 'Green illumination', 'Shake-awake', 'Includes spacer kit'],
    specs: [
      { label: 'Magnification', value: '3x' }, { label: 'Objective', value: '30 mm' }, { label: 'Eye relief', value: '2.8 in' },
      { label: 'Weight', value: '13.1 oz' }, { label: 'Click value', value: '0.5 MOA' }, { label: 'Battery', value: 'CR2032' },
    ],
  }),
  base({
    id: 503, slug: 'flint-5x', name: 'Flint 5x Prism', category: 'prism-scopes', price: 349, art: 'prism', finish: 'Matte black',
    short: '5x prism for mid-range work with a wide field of view.',
    description: 'A wide field of view for a 5x optic keeps you aware of what is around your target. Top mount a micro dot for a complete close-to-mid setup.',
    features: ['Top rail for a micro dot', 'Wide field of view', 'Etched BDC', 'Diopter adjust'],
    specs: [
      { label: 'Magnification', value: '5x' }, { label: 'Objective', value: '30 mm' }, { label: 'Eye relief', value: '2.6 in' },
      { label: 'Weight', value: '15.0 oz' }, { label: 'Click value', value: '0.5 MOA' }, { label: 'Battery', value: 'CR2032' },
    ],
  }),

  // ── Riflescopes ──────────────────────────────────────────
  base({
    id: 601, slug: 'meridian-4-20x50', name: 'Meridian 4-20x50 FFP', category: 'riflescopes', price: 649, art: 'longscope', finish: 'Matte black', featured: true,
    short: 'FFP mil scope with zero stop and tactile turrets.',
    description: 'Every click lands where it should. The Meridian tracks true across its full travel and returns to zero, with a mil reticle that stays correct at any power.',
    features: ['Zero stop elevation turret', 'Side parallax 10 yd to infinity', 'FFP mil tree reticle', 'Throw lever and sunshade'],
    specs: [
      { label: 'Magnification', value: '4–20x' }, { label: 'Objective', value: '50 mm' }, { label: 'Tube', value: '34 mm' },
      { label: 'Elevation travel', value: '28 MRAD' }, { label: 'Weight', value: '29.6 oz' }, { label: 'Click value', value: '0.1 MRAD' },
    ],
  }),
  base({
    id: 602, slug: 'meridian-5-30x56', name: 'Meridian 5-30x56 FFP', category: 'riflescopes', price: 999, art: 'longscope', finish: 'Matte black', badge: 'New',
    short: 'Extreme-range FFP scope with a 56 mm objective.',
    description: 'For competition and extended-range hunting. A 56 mm objective gathers light at dawn and dusk, and the turret has a revolution indicator so you always know where you are.',
    features: ['Revolution indicator', '56 mm objective', '34 mm tube, 32 MRAD travel', 'Illuminated center'],
    specs: [
      { label: 'Magnification', value: '5–30x' }, { label: 'Objective', value: '56 mm' }, { label: 'Tube', value: '34 mm' },
      { label: 'Elevation travel', value: '32 MRAD' }, { label: 'Weight', value: '34.1 oz' }, { label: 'Click value', value: '0.1 MRAD' },
    ],
  }),

  // ── Holsters ─────────────────────────────────────────────
  base({
    id: 701, slug: 'shadowline-iwb', name: 'Shadowline IWB Holster', category: 'holsters', price: 79, art: 'holster', finish: 'Black Kydex', featured: true,
    short: 'Inside-the-waistband Kydex holster with a claw for concealment.',
    description: 'Holds the gun tight to your body and pushes the grip in, so it prints less under a shirt. Cut for optics and adjustable for ride height and cant.',
    features: ['Optic cut', 'Adjustable retention', 'Concealment claw', 'Fits belts up to 1.75 in'],
    specs: [
      { label: 'Material', value: '.080 Kydex' }, { label: 'Carry', value: 'IWB, 3–5 o\'clock' }, { label: 'Clip', value: 'Steel, 1.5 in' },
      { label: 'Fits', value: 'Vale 9 Compact / Duty' }, { label: 'Hand', value: 'Right or left' },
    ],
    variants: [{ name: 'Hand', options: ['Right', 'Left'] }],
  }),
  base({
    id: 702, slug: 'backfield-pocket', name: 'Backfield Pocket Holster', category: 'holsters', price: 39, art: 'holster', finish: 'Coyote', badge: 'New',
    short: 'Pocket holster that keeps the gun upright and covers the trigger.',
    description: 'A grippy outer shell keeps the holster in the pocket while you draw, and the shape breaks up the outline so it reads as a wallet.',
    features: ['Covers trigger guard fully', 'Tacky outer shell', 'Printing shield', 'Front or rear pocket'],
    specs: [
      { label: 'Material', value: 'Laminated foam' }, { label: 'Carry', value: 'Front or back pocket' },
      { label: 'Fits', value: 'Wren .380 Micro' }, { label: 'Hand', value: 'Ambidextrous' },
    ],
  }),
  base({
    id: 703, slug: 'keel-owb-duty', name: 'Keel OWB Duty Holster', category: 'holsters', price: 149, art: 'holster', finish: 'Black',
    short: 'Level II retention duty holster for light-bearing pistols.',
    description: 'A thumb-release hood and passive retention for duty use. Takes most compact weapon lights.',
    features: ['Level II retention', 'Light-bearing', 'Belt slide and drop-leg options', 'Optic cut'],
    specs: [
      { label: 'Material', value: 'Injection-molded nylon' }, { label: 'Carry', value: 'OWB duty' }, { label: 'Retention', value: 'Level II' },
      { label: 'Fits', value: 'Vale 9 Duty' },
    ],
  }),

  // ── Mounts ───────────────────────────────────────────────
  base({
    id: 801, slug: 'spine-lpvo-mount', name: 'Spine 30 mm LPVO Mount', category: 'mounts', price: 129, art: 'mount', finish: 'Black anodized',
    short: 'One-piece cantilever mount at 1.93 in center height.',
    description: 'Machined from a single block of 7075 aluminum, with top and 45° accessory slots for a micro dot.',
    features: ['7075 aluminum, one piece', 'Top and 45° accessory slots', 'Torque values engraved', '1.93 in center height'],
    specs: [{ label: 'Tube', value: '30 mm' }, { label: 'Height', value: '1.93 in' }, { label: 'Weight', value: '6.8 oz' }],
    variants: [{ name: 'Tube', options: ['30 mm', '34 mm'] }],
  }),
  base({
    id: 802, slug: 'offset-45-mount', name: 'Offset 45° Dot Mount', category: 'mounts', price: 49, art: 'mount', finish: 'Black anodized', openBox: true, compareAt: 59,
    short: 'Offset mount for a backup micro dot next to your scope.',
    description: 'Roll the rifle 45° for a close-range dot without leaving your magnified optic.',
    features: ['RMR and RMSc plates', 'Clamps to Picatinny', 'Low profile'],
    specs: [{ label: 'Angle', value: '45°' }, { label: 'Footprint', value: 'RMR / RMSc' }, { label: 'Weight', value: '1.4 oz' }],
  }),
  base({
    id: 803, slug: 'riser-absolute', name: 'Riser 1.7 Absolute', category: 'mounts', price: 39, art: 'mount', finish: 'Black anodized',
    short: 'Riser that puts a reflex sight at lower-third co-witness.',
    description: 'Lift your dot to a natural head position on an AR-pattern rifle.',
    features: ['Lower-third co-witness', 'Quick-detach lever', 'Fits most full-size reflex sights'],
    specs: [{ label: 'Height', value: '1.7 in' }, { label: 'Mount', value: 'Picatinny QD' }],
  }),

  // ── Armor ────────────────────────────────────────────────
  base({
    id: 1001, slug: 'bastion-l3-plate', name: 'Bastion Level III+ Plate', category: 'armor', price: 189, art: 'plate', finish: 'Black polyurea', featured: true, badge: 'New',
    short: 'Standalone 10x12 rifle plate, single curve, 4.9 lb.',
    description: 'A standalone Level III+ plate built around a lightweight polyethylene core and a steel strike face, coated in polyurea to cut spall and survive drops. Shooter\'s cut corners keep the stock clear when you shoulder a rifle.',
    features: ['Standalone, no soft armor needed', 'Rated against common rifle threats', 'Polyurea coating reduces spall', 'Shooter\'s cut, single curve'],
    specs: [{ label: 'Protection', value: 'Level III+ standalone' }, { label: 'Size', value: '10 x 12 in' }, { label: 'Weight', value: '4.9 lb' }, { label: 'Curve', value: 'Single' }, { label: 'Thickness', value: '0.85 in' }],
    variants: [{ name: 'Size', options: ['10 x 12 in', '11 x 14 in'] }],
  }),
  base({
    id: 1002, slug: 'bastion-l4-ceramic', name: 'Bastion Level IV Ceramic', category: 'armor', price: 329, art: 'plate', finish: 'Black',
    short: 'Ceramic composite plate for armor-piercing threats.',
    description: 'A Level IV alumina ceramic plate on a polyethylene backer. Heavier than steel-faced plates, but rated to stop armor-piercing rifle rounds.',
    features: ['Ceramic strike face', 'Multi-hit tested', 'Multi-curve for comfort', 'Ships with a padded cover'],
    specs: [{ label: 'Protection', value: 'Level IV in-conjunction' }, { label: 'Size', value: '10 x 12 in' }, { label: 'Weight', value: '7.6 lb' }, { label: 'Curve', value: 'Multi' }],
  }),
  base({
    id: 1003, slug: 'rampart-plate-carrier', name: 'Rampart Plate Carrier', category: 'armor', price: 239, art: 'carrier', finish: 'Multicam', featured: true,
    short: 'Low-profile carrier with laser-cut MOLLE and a quick-release cummerbund.',
    description: 'A slick, low-profile carrier that holds 10x12 or 11x14 plates. Laser-cut MOLLE front and back, an elastic cummerbund with side plate pockets, and padded shoulders for long days.',
    features: ['Fits 10x12 and 11x14 plates', 'Laser-cut MOLLE front and back', 'Quick-release cummerbund', 'Loop panel for ID and patches'],
    specs: [{ label: 'Material', value: '500D Cordura' }, { label: 'Plates', value: '10x12 / 11x14' }, { label: 'Weight (empty)', value: '2.1 lb' }],
    variants: [{ name: 'Color', options: ['Multicam', 'Ranger green', 'Black', 'Coyote'] }],
  }),
  base({
    id: 1004, slug: 'vigil-ballistic-helmet', name: 'Vigil High-Cut Helmet', category: 'armor', price: 449, art: 'helmet', finish: 'Ranger green',
    short: 'Level IIIA high-cut helmet with rails and NVG shroud.',
    description: 'A high-cut ballistic helmet that leaves room for electronic hearing protection. Rails for lights and comms, a night vision shroud, and a dial-fit suspension.',
    features: ['Level IIIA ballistic shell', 'ARC rails and NVG shroud', 'Dial-fit suspension with pads', 'High cut for headsets'],
    specs: [{ label: 'Protection', value: 'NIJ Level IIIA' }, { label: 'Cut', value: 'High' }, { label: 'Weight', value: '3.1 lb (L)' }],
    variants: [{ name: 'Size', options: ['M', 'L', 'XL'] }],
  }),
  // ── Gear ─────────────────────────────────────────────────
  base({
    id: 1101, slug: 'vale-9-magazine', name: 'Vale 9 Magazine, 15 rd', category: 'gear', price: 34, art: 'magazine', finish: 'Black',
    short: 'Factory 15-round magazine with a steel-lined body.',
    description: 'Factory magazines for the Vale 9 Compact. Steel-lined polymer body, anti-tilt follower and witness holes every few rounds.',
    features: ['Steel-lined body', 'Anti-tilt follower', 'Numbered witness holes'],
    specs: [{ label: 'Capacity', value: '15 rounds' }, { label: 'Fits', value: 'Vale 9 Compact' }],
  }),
  base({
    id: 1102, slug: 'range-ammo-9mm', name: '9mm Range Pack, 124 gr', category: 'gear', price: 22, art: 'ammo', finish: 'Brass',
    short: 'Brass-cased 124 gr FMJ for practice and zeroing.',
    description: 'Clean-burning, brass-cased practice ammunition. Ships to your door where local law allows.',
    features: ['Reloadable brass cases', 'Clean-burning powder', 'Consistent velocity'],
    specs: [{ label: 'Caliber', value: '9mm Luger' }, { label: 'Bullet', value: '124 gr FMJ' }, { label: 'Count', value: '50 rounds' }],
    variants: [{ name: 'Box', options: ['50 rounds', '1,000 rounds'] }],
  }),
]

export const reviews = [
  { id: 1, product: 'Meridian 4-20x50 FFP', productSlug: 'meridian-4-20x50', art: 'sniperProne', name: 'Faraz A.', rating: 5, text: 'Tracked a full box test at 100 yards and came back to zero every time. The glass holds up well against scopes at twice the price.' },
  { id: 2, product: 'Ember Enclosed EX', productSlug: 'ember-enclosed-ex', art: 'handGun', name: 'Daniel R.', rating: 5, text: 'Carried it through a wet week of training. No lint or rain on the emitter, dot never fogged, never lost zero.' },
  { id: 3, product: 'Vale 9 Compact', productSlug: 'vale-9-compact', art: 'pistolBlack', name: 'Hamza K.', rating: 5, text: 'Easiest gun to conceal I have owned that still shoots like a full-size. The trigger is better than my old duty pistol.' },
  { id: 4, product: 'Crestline 1-6 FFP', productSlug: 'crestline-1-6-ffp', art: 'rifleScopeClose', name: 'Marcus T.', rating: 5, text: 'True 1x with both eyes open, and the dot is bright enough in full sun. Holdovers matched my dope out to 500.' },
  { id: 5, product: 'Flint 1x20 Micro Prism', productSlug: 'flint-1x20-micro-prism', art: 'scopeTrees', name: 'Sana M.', rating: 4, text: 'I have astigmatism and every red dot looked like a smudge. The etched reticle is sharp. Wish the eye relief was a bit longer.' },
  { id: 6, product: 'Shadowline IWB Holster', productSlug: 'shadowline-iwb', art: 'holsterGun', name: 'Owen P.', rating: 5, text: 'The claw actually works. With a fitted tee nobody at the office has noticed in three months.' },
  { id: 7, product: 'Talon 556 Carbine', productSlug: 'talon-556-carbine', art: 'rifleLog', name: 'Imran S.', rating: 5, text: 'Eight hundred rounds with mixed ammo and zero malfunctions. Soft recoil from the mid-length gas.' },
  { id: 8, product: 'Wren .380 Micro', productSlug: 'wren-380-micro', art: 'pocketCarry', name: 'Leah W.', rating: 5, text: 'My hands are weak from arthritis and this is the first pistol I can rack without fighting it.' },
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
