<script setup lang="ts">
import { formatPrice, type Product } from '../product'

const props = defineProps<{ product: Product }>()
</script>

<template>
  <li class="cart-line">
    <img :src="props.product.image" :alt="props.product.title" width="48" height="48" />
    <span class="cart-line-title">{{ props.product.title }}</span>
    <span class="price">{{ formatPrice(props.product.priceCents) }}</span>
  </li>
</template>
