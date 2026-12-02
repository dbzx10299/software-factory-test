<script setup lang="ts">
import { useId } from 'vue'
import { formatPrice, type Product } from '../product'

const props = defineProps<{ product: Product }>()

const titleId = useId()
</script>

<template>
  <article class="product-card" :aria-labelledby="titleId">
    <img :src="props.product.image" :alt="props.product.title" width="96" height="96" />
    <h2 :id="titleId">{{ props.product.title }}</h2>
    <p class="price">{{ formatPrice(props.product.priceCents) }}</p>
    <button type="button">Add to cart</button>
  </article>
</template>
