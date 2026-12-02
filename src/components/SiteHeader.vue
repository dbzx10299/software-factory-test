<script setup lang="ts">
import { computed, useTemplateRef, watch } from 'vue'
import { useCart } from '../cart'
import { useCartDrawer } from '../cartDrawer'

const cart = useCart()
const cartDrawer = useCartDrawer()

const cartButtonLabel = computed(() => {
  const count = cart.count.value
  if (count === 0) return 'Open cart'
  return `Open cart, ${count} ${count === 1 ? 'Product' : 'Products'}`
})

// However the Cart Drawer closes, focus comes back to the cart icon button.
const cartIconButton = useTemplateRef<HTMLButtonElement>('cartIconButton')
watch(
  cartDrawer.isOpen,
  (isOpen) => {
    if (!isOpen) cartIconButton.value?.focus()
  },
  { flush: 'post' },
)
</script>

<template>
  <header class="site-header">
    <span class="site-name">Cart Prototype</span>
    <button
      ref="cartIconButton"
      type="button"
      class="cart-button"
      :aria-label="cartButtonLabel"
      @click="cartDrawer.open()"
    >
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 24 24"
        width="24"
        height="24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <circle cx="9" cy="21" r="1" />
        <circle cx="20" cy="21" r="1" />
        <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
      </svg>
      <span v-if="cart.count.value > 0" class="cart-badge">{{ cart.count.value }}</span>
    </button>
  </header>
</template>
