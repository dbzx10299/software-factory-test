<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, useId, useTemplateRef, watch } from 'vue'
import CartLine from './CartLine.vue'
import { useCart } from '../cart'
import { useCartDrawer } from '../cartDrawer'
import { formatPrice } from '../product'

const cart = useCart()
const cartDrawer = useCartDrawer()

const headingId = useId()

const dialog = useTemplateRef<HTMLElement>('dialog')

const focusableSelector = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

// Queried on every Tab, so controls that come and go (e.g. Cart Lines) are always included.
function focusableElements(): HTMLElement[] {
  return Array.from(dialog.value?.querySelectorAll<HTMLElement>(focusableSelector) ?? [])
}

// Keep Tab and Shift+Tab inside the dialog, wrapping at either end.
function trapTab(event: KeyboardEvent): void {
  const focusables = focusableElements()
  if (focusables.length === 0) return
  const first = focusables[0]
  const last = focusables[focusables.length - 1]
  const active = document.activeElement
  const focusIsInside = active instanceof HTMLElement && dialog.value?.contains(active)
  if (event.shiftKey && (active === first || !focusIsInside)) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && (active === last || !focusIsInside)) {
    event.preventDefault()
    first.focus()
  }
}

// Listen on the document so keys are caught even if focus has left the dialog
// (e.g. after a click on non-focusable panel content).
function onKeydown(event: KeyboardEvent): void {
  if (!cartDrawer.isOpen.value) return
  if (event.key === 'Escape') cartDrawer.close()
  else if (event.key === 'Tab') trapTab(event)
}
onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))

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

// Focus: on open, move focus into the dialog (the × button);
// on close, by any method, send it back to the control that opened it (the cart button).
const closeButton = useTemplateRef<HTMLButtonElement>('closeButton')
watch(
  cartDrawer.isOpen,
  (isOpen) => {
    if (isOpen) closeButton.value?.focus()
    else cartDrawer.opener()?.focus()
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
          v-for="(product, index) in cart.cartLines.value"
          :key="product.id"
          :product="product"
          @remove="removeCartLine(product.id, index)"
        />
      </ul>
      <p class="cart-total">Total {{ formatPrice(cart.totalCents.value) }}</p>
    </div>
  </div>
</template>
