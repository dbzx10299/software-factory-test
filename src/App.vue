<script setup lang="ts">
import ProductCard from './components/ProductCard.vue'
import SiteHeader from './components/SiteHeader.vue'
import CartDrawer from './components/CartDrawer.vue'
import { provideCart } from './cart'
import { provideCartDrawer } from './cartDrawer'
import { ceramicMug } from './product'

provideCart()
provideCartDrawer()
</script>

<template>
  <SiteHeader />
  <main>
    <ProductCard :product="ceramicMug" />
  </main>
  <CartDrawer />
</template>
