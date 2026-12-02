import ceramicMugImage from './assets/ceramic-mug.svg'

export interface Product {
  id: string
  title: string
  image: string
  /** Whole US cents, so sums never hit floating-point error. */
  priceCents: number
}

export const ceramicMug: Product = {
  id: 'ceramic-mug',
  title: 'Ceramic Mug',
  image: ceramicMugImage,
  priceCents: 1200,
}

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function formatPrice(cents: number): string {
  return usd.format(cents / 100)
}
