<script setup lang="ts">
import { computed, useId } from 'vue'
import { useCart } from '../cart'
import { formatPrice, type Product } from '../product'

const props = defineProps<{ product: Product }>()

const cart = useCart()
const inCart = computed(() => cart.has(props.product.id))

const titleId = useId()
</script>

<template>
  <article class="product-card" :aria-labelledby="titleId">
    <img :src="props.product.image" :alt="props.product.title" width="96" height="96" />
    <h2 :id="titleId">{{ props.product.title }}</h2>
    <p class="price">{{ formatPrice(props.product.priceCents) }}</p>
    <button type="button" :disabled="inCart" @click="cart.add(props.product)">
      {{ inCart ? 'In cart' : 'Add to cart' }}
    </button>
  </article>
</template>
