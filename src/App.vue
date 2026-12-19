<script setup>
import AppHeader from './components/AppHeader.vue'
import AppFooter from './components/AppFooter.vue'
import MiniPlayer from './components/MiniPlayer.vue'
</script>

<template>
  <div class="app-shell">
    <AppHeader />
    <main class="page-main">
      <RouterView />
    </main>
    <AppFooter />
    <MiniPlayer />
  </div>
</template>
