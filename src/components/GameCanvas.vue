<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { usePixi } from '@/game/usePixi'

const containerRef = ref<HTMLDivElement | null>(null)
const { mountPixi, destroyPixi } = usePixi()

onMounted(() => {
  if (containerRef.value) mountPixi(containerRef.value)
})

onBeforeUnmount(() => {
  destroyPixi()
})
</script>

<template>
  <div ref="containerRef" class="canvas-host"></div>
</template>

<style scoped>
.canvas-host {
  width: 100%;
  height: 100%;
  outline: none;
}
</style>
