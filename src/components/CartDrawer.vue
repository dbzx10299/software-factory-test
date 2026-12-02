<script setup lang="ts">
import { onBeforeUnmount, onMounted, useId, useTemplateRef, watch } from 'vue'
import CartLine from './CartLine.vue'
import { useCart } from '../cart'
import { useCartDrawer } from '../cartDrawer'
import { formatPrice } from '../product'

const cart = useCart()
const cartDrawer = useCartDrawer()

const headingId = useId()

// Listen on the document: focus may still be on the cart button when the drawer opens.
function closeOnEscape(event: KeyboardEvent): void {
  if (event.key === 'Escape' && cartDrawer.isOpen.value) cartDrawer.close()
}
onMounted(() => document.addEventListener('keydown', closeOnEscape))
onBeforeUnmount(() => document.removeEventListener('keydown', closeOnEscape))

// Scroll lock: while open, the page behind the Cart Drawer can't scroll.
let overflowBeforeLock: string | null = null
function lockScroll(): void {
  if (overflowBeforeLock !== null) return
  overflowBeforeLock = document.documentElement.style.overflow
  document.documentElement.style.overflow = 'hidden'
}
function unlockScroll(): void {
  if (overflowBeforeLock === null) return
  document.documentElement.style.overflow = overflowBeforeLock
  overflowBeforeLock = null
}
watch(cartDrawer.isOpen, (isOpen) => (isOpen ? lockScroll() : unlockScroll()), { immediate: true })
onBeforeUnmount(unlockScroll)

// Focus: on open, move focus into the dialog (the × button).
const closeButton = useTemplateRef<HTMLButtonElement>('closeButton')
watch(
  cartDrawer.isOpen,
  (isOpen) => {
    if (isOpen) closeButton.value?.focus()
  },
  { flush: 'post' },
)
</script>

<template>
  <!--
    Like a native <dialog>, the dialog element is the full-screen dimmed backdrop
    and the panel sits inside it: a click landing on the dialog itself is a backdrop click.
  -->
  <div
    v-if="cartDrawer.isOpen.value"
    class="cart-drawer"
    role="dialog"
    aria-modal="true"
    :aria-labelledby="headingId"
    @click.self="cartDrawer.close()"
  >
    <div class="cart-drawer-panel">
      <div class="cart-drawer-header">
        <h2 :id="headingId">Cart</h2>
        <button
          ref="closeButton"
          type="button"
          class="cart-drawer-close"
          aria-label="Close cart"
          @click="cartDrawer.close()"
        >
          <span aria-hidden="true">&times;</span>
        </button>
      </div>
      <p v-if="cart.count.value === 0">Your cart is empty</p>
      <ul v-else class="cart-lines">
        <CartLine v-for="product in cart.cartLines.value" :key="product.id" :product="product" />
      </ul>
      <p class="cart-total">Total {{ formatPrice(cart.totalCents.value) }}</p>
    </div>
  </div>
</template>
