// Photography library. All photos are from Unsplash (free for commercial use under the Unsplash License)
// and are served from Unsplash's image CDN with on-the-fly resizing. Replace any entry with the client's
// own photography (or a Laravel-served URL) and every page that uses the key updates.
export interface PhotoDef { src: string; alt: string; page: string; pos?: string; /** true = downloaded into public/photos as <src>-480|960|1600.jpg */ local?: boolean }

const U = (id: string) => `https://images.unsplash.com/${id}`
/** A photo downloaded from Unsplash into public/photos (three widths). */
const L = (name: string) => `/photos/${name}`

export const photos = {
  pistolBlack: { src: U('photo-1595590424283-b8f17842773f'), alt: 'Black semi-automatic pistol on dark fabric', page: 'https://unsplash.com/photos/MfM3p2yn4Ew' },
  pistolBlack2: { src: U('photo-1619760563678-02e23d15f69f'), alt: 'Semi-automatic pistol on black fabric', page: 'https://unsplash.com/photos/Fk5VfecUrjo' },
  pistolMag: { src: U('photo-1681680012700-ef9b162f2f33'), alt: 'Pistol with a textured grip next to a steel magazine', page: 'https://unsplash.com/photos/kVjj9zPshxU' },
  pistolGray: { src: U('photo-1581955957646-b5a446b6100a'), alt: 'Semi-automatic pistol on grey fabric', page: 'https://unsplash.com/photos/e0kgA5otj0Q' },
  pistolAmmo: { src: U('photo-1580865767741-37cd59206d74'), alt: 'Pistol resting on a pile of brass cartridges', page: 'https://unsplash.com/photos/xnK_o6OdTew' },
  pistolsPair: { src: U('photo-1700774606158-a4fa926f0bee'), alt: 'Two pistols side by side', page: 'https://unsplash.com/photos/bUFWYWJt7zw' },
  pistolWood: { src: U('photo-1665575734986-fb7b960083cc'), alt: 'Pistol on a wooden surface', page: 'https://unsplash.com/photos/bnnCDp7k3ns' },
  rifleLog: { src: U('photo-1591123720164-de1348028a82'), alt: 'Black rifle resting on a log', page: 'https://unsplash.com/photos/D6egwLuXVDU' },
  rifleScopeSoil: { src: U('photo-1585589197566-b482772f8831'), alt: 'Scoped rifle lying on dry ground', page: 'https://unsplash.com/photos/-lWubJa7-co' },
  scopeTrees: { src: U('photo-1725469065847-537973a71806'), alt: 'Close-up of a rifle scope with trees behind', page: 'https://unsplash.com/photos/Wr9T6S5K7yM' },
  rifleScopeClose: { src: U('photo-1713643562457-d958596c7022'), alt: 'Close-up of a rifle with a scope mounted', page: 'https://unsplash.com/photos/n_1mL_Zus8w' },
  sniperMan: { src: U('photo-1523652705139-0bcd8a14a54a'), alt: 'Shooter holding a precision rifle', page: 'https://unsplash.com/photos/LltzcvrRArQ' },
  sniperProne: { src: U('photo-1522869870356-127b04d38aa1'), alt: 'Shooter behind a scoped rifle', page: 'https://unsplash.com/photos/bgJiSoC7kMM' },
  holsterGun: { src: U('photo-1679759002617-8de0045b06f6'), alt: 'Holstered pistol on a bench', page: 'https://unsplash.com/photos/NZWmT-C_kFQ' },
  holsterBench: { src: U('photo-1679759002555-fbc7cb8fb9c0'), alt: 'Black holster on a wooden bench', page: 'https://unsplash.com/photos/K-0sS7TIZ1o' },
  holstersTable: { src: U('photo-1679759023214-8a2056285053'), alt: 'Two holsters on a wooden table', page: 'https://unsplash.com/photos/LTfH4OuMUOg' },
  holstersTable2: { src: U('photo-1679758993039-3bf5ecd20e90'), alt: 'Pair of holsters on a table', page: 'https://unsplash.com/photos/cpm684esGec' },
  holsterStitch: { src: U('photo-1679759021928-066137103478'), alt: 'Black holster with contrast stitching', page: 'https://unsplash.com/photos/Ox_Gx5AD74g' },
  pocketCarry: { src: U('photo-1679758992949-93e19e213d71'), alt: 'Man carrying a pistol in his back pocket', page: 'https://unsplash.com/photos/0UZ87N7br8M' },
  handGun: { src: U('photo-1638262052648-0e307c6763f8'), alt: 'Man holding a pistol in his right hand', page: 'https://unsplash.com/photos/_0xdTXRcLVQ' },
  monoHold: { src: U('photo-1564993719576-7b00be6317cd'), alt: 'Black and white photo of a person holding a pistol', page: 'https://unsplash.com/photos/ugdKmhDg1m8' },
  suitGun: { src: U('photo-1674013616944-b64f9877761c'), alt: 'Man in a dark suit holding a pistol', page: 'https://unsplash.com/photos/r4Xrc-p_CxM' },
  tacticalBlack: { src: U('flagged/photo-1560177776-55a762c5c000'), alt: 'Operator in black tactical gear holding a rifle', page: 'https://unsplash.com/photos/ExxuYNsViC4' },
  manRifle: { src: U('flagged/photo-1560177776-295b9cd779de'), alt: 'Man holding a rifle in low light', page: 'https://unsplash.com/photos/0q90Mumo-xE' },
  soldierVest: { src: U('photo-1764054059925-b67843fff762'), alt: 'Soldier wearing a camouflage plate carrier', page: 'https://unsplash.com/photos/tkliSKOO9Ck' },
  vestPouches: { src: U('photo-1784612207661-f0deb9ce0223'), alt: 'Multicam plate carrier with magazine pouches', page: 'https://unsplash.com/photos/pDkapDYImqU' },
  helmet: { src: U('photo-1598744401489-b0787914d9a2'), alt: 'Man in camouflage wearing a ballistic helmet', page: 'https://unsplash.com/photos/WFYigs5OihU' },
  teamGear: { src: U('photo-1641810635290-04b9dbd21a21'), alt: 'Group of men in tactical gear', page: 'https://unsplash.com/photos/444M6ruAFhM' },
  camoRifle: { src: U('photo-1579912437766-7896df6d3cd3'), alt: 'Man in camouflage uniform holding a rifle', page: 'https://unsplash.com/photos/ZesUefCgYLc' },
  // Product photography downloaded locally (Unsplash License) so the catalogue never depends on a third-party CDN.
  dotPistolRed: { src: L('dot-pistol-red'), local: true, alt: 'Pistol with a red dot sight under red studio light', page: 'https://unsplash.com/photos/FRhYCzyIlLI' },
  dotRedLit: { src: L('dot-red-lit'), local: true, alt: 'Pistol with a red dot optic lit in red', page: 'https://unsplash.com/photos/V4MFtMINUuY' },
  dotClose: { src: L('dot-close'), local: true, alt: 'Close-up of a pistol with an optic and a 9mm round', page: 'https://unsplash.com/photos/Rz4eKtupyTI' },
  dotVest: { src: L('dot-vest'), local: true, alt: 'Optic-equipped pistol resting on a plate carrier', page: 'https://unsplash.com/photos/WFi35k-opAw' },
  dotHolo: { src: L('dot-holo'), local: true, alt: 'Holographic sight on a carbine, shooter in the background', page: 'https://unsplash.com/photos/pm1aXcxH5W4' },
  dotRifle: { src: L('dot-rifle'), local: true, alt: 'Short carbine with a red dot and rail on a dark background', page: 'https://unsplash.com/photos/NZXkvELINdU' },
  scopeClose: { src: L('scope-close'), local: true, alt: 'Close-up of a scope mounted on a rifle', page: 'https://unsplash.com/photos/8zVCtoOH6hs', pos: '50% 40%' },
  scopeBipod: { src: L('scope-bipod'), local: true, alt: 'Scoped rifle on a bipod over green hills', page: 'https://unsplash.com/photos/2q3RH6grop4' },
  scopeTarget: { src: L('scope-target'), local: true, alt: 'Scoped rifle beside a shot-up target', page: 'https://unsplash.com/photos/SrWw838OBWQ' },
  rifleDotStump: { src: L('rifle-dot-stump'), local: true, alt: 'Carbine with a red dot on a stump above a valley', page: 'https://unsplash.com/photos/dntqkJecE6Y' },
  woodRifleA: { src: L('wood-rifle-a'), local: true, alt: 'Tan rifle with an optic on a wooden table', page: 'https://unsplash.com/photos/aykTm863CFg' },
  woodRifleB: { src: L('wood-rifle-b'), local: true, alt: 'Tan carbine with a mounted optic on dark wood', page: 'https://unsplash.com/photos/EhfQb8TBhKY' },
  glockBlack: { src: L('glock-black'), local: true, alt: 'Glock pistol with a Trijicon RMR red dot and weapon light on a black background', page: 'https://unsplash.com/photos/_lgo1zoPp90' },
  glockHand: { src: L('glock-hand'), local: true, alt: 'Glock pistol held in a hand', page: 'https://unsplash.com/photos/41SKIzYcFh0' },
  glockLight: { src: L('glock-light'), local: true, alt: 'Glock pistol with a weapon light held in a hand', page: 'https://unsplash.com/photos/LcAaVZXDTkI' },
  glockParts: { src: L('glock-parts'), local: true, alt: 'Disassembled Glock with slide, barrel, recoil spring and magazine laid out', page: 'https://unsplash.com/photos/ldbycTaEkIQ' },
  glockHolsterDot: { src: L('glock-holster-dot'), local: true, alt: 'Glock 19 with a red dot sight in a leather holster', page: 'https://unsplash.com/photos/3-MMpFP_z9Y' },
  glockIwb: { src: L('glock-iwb'), local: true, alt: 'Glock in an inside-the-waistband leather holster with a belt', page: 'https://unsplash.com/photos/SBlaaSFGhcM' },
  plateCarrier: { src: L('plate-carrier'), local: true, alt: 'Multicam plate carrier with magazines standing on a floor', page: 'https://unsplash.com/photos/Bw5MpZ7AAfo' },
  vestMan: { src: L('vest-man'), local: true, alt: 'Man wearing a low-profile plate carrier under an open shirt', page: 'https://unsplash.com/photos/V6nkjTLBIR4' },
} satisfies Record<string, PhotoDef>

export type PhotoKey = keyof typeof photos

/** Local 3D product renders (public/renders). */
export const renders = {
  reddot: '/renders/reddot.webp', 'reddot-enclosed': '/renders/reddot-enclosed.webp', 'reddot-fde': '/renders/reddot-fde.webp',
  prism: '/renders/prism.webp', 'prism-fde': '/renders/prism-fde.webp', mount: '/renders/mount.webp',
  plate: '/renders/plate.webp', 'plate-2': '/renders/plate-2.webp', pistol: '/renders/pistol.webp',
} as const
export type RenderKey = keyof typeof renders

const LOCAL_WIDTHS = [480, 960, 1600]
/** Pixel widths a photo is available at (the CDN resizes on the fly, local files come in three sizes). */
export const photoWidths = (key: PhotoKey) => ((photos[key] as PhotoDef).local ? LOCAL_WIDTHS : [480, 800, 1200, 1800, 2400])

export const photoUrl = (key: PhotoKey, w: number, h?: number) => {
  const p = photos[key] as PhotoDef
  if (p.local) return `${p.src}-${LOCAL_WIDTHS.find((x) => x >= w) ?? 1600}.jpg`
  return `${p.src}?auto=format&fit=crop&q=70&w=${w}${h ? `&h=${h}` : ''}`
}
