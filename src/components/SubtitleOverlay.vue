<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '@/stores/game'

const game = useGameStore()

const shouldShow = computed(() => game.subtitleEnabled && (!!game.subtitle.primary || !!game.subtitle.secondary))
</script>

<template>
  <div v-if="shouldShow" class="subtitle-overlay">
    <div class="line primary">{{ game.subtitle.primary }}</div>
    <div v-if="game.subtitle.secondary" class="line secondary">{{ game.subtitle.secondary }}</div>
  </div>
</template>

<style scoped>
.subtitle-overlay {
  position: absolute;
  left: 50%;
  bottom: 28px;
  transform: translateX(-50%);
  text-align: center;
  color: #f7f7ff;
  text-shadow:
    0 1px 2px rgba(0, 0, 0, 0.55),
    0 -1px 2px rgba(0, 0, 0, 0.4);
  padding: 8px 14px;
  background: rgba(6, 6, 10, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 8px;
  max-width: 90vw;
}

.line {
  font-family: "Press Start 2P", system-ui, sans-serif;
  font-size: 10px;
  line-height: 1.4;
}

.primary {
  margin-bottom: 4px;
}

.secondary {
  opacity: 0.85;
}
</style>
