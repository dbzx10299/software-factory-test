import { inject, provide, readonly, ref, type InjectionKey } from 'vue'

/**
 * Whether the Cart Drawer is open. This is UI state, kept apart from the Cart:
 * the header's cart button opens it and the Cart Drawer closes it.
 */
function createCartDrawer() {
  const isOpen = ref(false)
  // The control that opened the Cart Drawer, so focus can go back to it on close.
  // Passed in rather than read from document.activeElement: some browsers don't focus buttons on click.
  let opener: HTMLElement | null = null

  function open(openedBy: HTMLElement | null = null): void {
    opener = openedBy
    isOpen.value = true
  }

  function close(): void {
    isOpen.value = false
  }

  return { isOpen: readonly(isOpen), open, close, opener: () => opener }
}

export type CartDrawerState = ReturnType<typeof createCartDrawer>

const cartDrawerKey: InjectionKey<CartDrawerState> = Symbol('cartDrawer')

/** Call once in the root App: each App instance starts with the Cart Drawer closed. */
export function provideCartDrawer(): CartDrawerState {
  const cartDrawer = createCartDrawer()
  provide(cartDrawerKey, cartDrawer)
  return cartDrawer
}

export function useCartDrawer(): CartDrawerState {
  const cartDrawer = inject(cartDrawerKey)
  if (!cartDrawer) {
    throw new Error('useCartDrawer() called outside an App that provides a Cart Drawer')
  }
  return cartDrawer
}
