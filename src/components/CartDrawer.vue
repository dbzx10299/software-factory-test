<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, useId, useTemplateRef, watch } from 'vue'
import CartLine from './CartLine.vue'
import { useCart } from '../cart'
import { useCartDrawer } from '../cartDrawer'
import { formatPrice } from '../product'
import { useFocusTrap } from '../composables/useFocusTrap'
import { useScrollLock } from '../composables/useScrollLock'

const cart = useCart()
const cartDrawer = useCartDrawer()

const headingId = useId()

const dialog = useTemplateRef<HTMLElement>('dialog')
useFocusTrap(dialog, cartDrawer.isOpen)
useScrollLock(cartDrawer.isOpen)

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && cartDrawer.isOpen.value) cartDrawer.close()
}
onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))

// Focus: on open, move focus into the dialog (the × button).
// The header returns focus to the cart icon button on close.
const closeButton = useTemplateRef<HTMLButtonElement>('closeButton')
watch(
  cartDrawer.isOpen,
  (isOpen) => {
    if (isOpen) closeButton.value?.focus()
  },
  { flush: 'post' },
)

// Removing a Cart Line destroys its focused remove button, so move focus to the remove
// button now in its place (the next Cart Line, else the previous one), else the × button.
const cartLineList = useTemplateRef<HTMLElement>('cartLineList')
async function removeCartLine(productId: string, index: number): Promise<void> {
  cart.remove(productId)
  await nextTick()
  const removeButtons = cartLineList.value?.querySelectorAll<HTMLElement>('.cart-line-remove') ?? []
  const target = removeButtons[Math.min(index, removeButtons.length - 1)] ?? closeButton.value
  target?.focus()
}
</script>

<template>
  <!-- The dimmed backdrop: role-less, so a click landing on it directly closes the Cart Drawer. -->
  <div v-if="cartDrawer.isOpen.value" class="cart-drawer" @click.self="cartDrawer.close()">
    <div
      ref="dialog"
      class="cart-drawer-panel"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="headingId"
    >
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
      <ul v-else ref="cartLineList" class="cart-lines">
        <CartLine
          v-for="(product, index) in cart.productsInCart.value"
          :key="product.id"
          :product="product"
          @remove="removeCartLine(product.id, index)"
        />
      </ul>
      <p class="cart-total">Total {{ formatPrice(cart.totalCents.value) }}</p>
    </div>
  </div>
</template>
