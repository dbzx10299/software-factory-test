<script setup lang="ts">
import ProductCard from './components/ProductCard.vue'
import SiteHeader from './components/SiteHeader.vue'
import { provideCart } from './cart'
import { product } from './product'

provideCart()
</script>

<template>
  <SiteHeader />
  <main>
    <ProductCard :product="product" />
  </main>
</template>
