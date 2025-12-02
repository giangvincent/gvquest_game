<script setup lang="ts">
import GameCanvas from '@/components/GameCanvas.vue'
import SubtitleOverlay from '@/components/SubtitleOverlay.vue'
</script>

<template>
  <div class="app-root">
    <GameCanvas />
    <SubtitleOverlay />
  </div>
</template>

<style scoped>
.app-root {
  height: 100vh;
  width: 100vw;
  position: relative;
}
</style>
