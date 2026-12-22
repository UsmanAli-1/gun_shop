/** Catalogue prices are stored in USD; every price shown on the site is converted to Pakistani rupees here. */
export const USD_TO_PKR = 280
const fmt = new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 })
export const money = (n: number) => fmt.format(Math.round(n * USD_TO_PKR))
export const dateLong = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
