<script setup lang="ts">
import { formatPrice, type Product } from '../product'

const props = defineProps<{ product: Product }>()

// The Cart Drawer does the removal, so it can move focus off the destroyed button.
const emit = defineEmits<{ remove: [] }>()
</script>

<template>
  <li class="cart-line">
    <img :src="props.product.image" :alt="props.product.title" width="48" height="48" />
    <span class="cart-line-title">{{ props.product.title }}</span>
    <span class="price">{{ formatPrice(props.product.priceCents) }}</span>
    <button
      type="button"
      class="cart-line-remove"
      :aria-label="`Remove ${props.product.title} from cart`"
      @click="emit('remove')"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
      </svg>
    </button>
  </li>
</template>
