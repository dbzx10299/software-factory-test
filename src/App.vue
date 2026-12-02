<script setup lang="ts">
import ProductCard from './components/ProductCard.vue'
import { product } from './product'
</script>

<template>
  <main>
    <ProductCard :product="product" />
  </main>
</template>
