import { computed, inject, provide, readonly, ref, type InjectionKey } from 'vue'
import type { Product } from './product'

/**
 * The shopper's Cart, held in memory only. Each Product appears at most once,
 * so every Product in the Cart is one Cart Line. Count and Total are derived.
 */
function createCart() {
  const products = ref<Product[]>([])

  /** The Products in the Cart, in the order added: one Cart Line each. */
  const productsInCart = computed(() => readonly(products.value))
  const count = computed(() => products.value.length)
  const totalCents = computed(() =>
    products.value.reduce((sum, product) => sum + product.priceCents, 0),
  )

  function has(productId: string): boolean {
    return products.value.some((product) => product.id === productId)
  }

  function add(product: Product): void {
    if (has(product.id)) return
    products.value.push(product)
  }

  function remove(productId: string): void {
    products.value = products.value.filter((product) => product.id !== productId)
  }

  return { productsInCart, count, totalCents, has, add, remove }
}

export type Cart = ReturnType<typeof createCart>

const cartKey: InjectionKey<Cart> = Symbol('cart')

/** Call once in the root App: each App instance gets a fresh, empty Cart. */
export function provideCart(): Cart {
  const cart = createCart()
  provide(cartKey, cart)
  return cart
}

export function useCart(): Cart {
  const cart = inject(cartKey)
  if (!cart) throw new Error('useCart() called outside an App that provides a Cart')
  return cart
}
