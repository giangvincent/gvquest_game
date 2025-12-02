export type Input = {
  keys: Record<string, boolean>
  wasPressed(key: string): boolean
  consume(key: string): boolean
  pointer: { x: number; y: number; down: boolean }
  wasTapped(): boolean
}

const keys: Record<string, boolean> = {}
const once = new Set<string>()
const pointer = { x: 0, y: 0, down: false }
let tapped = false

function onDown(e: KeyboardEvent) {
  const key = e.key.toLowerCase()
  keys[key] = true
  once.add(key)
}

function onUp(e: KeyboardEvent) {
  keys[e.key.toLowerCase()] = false
}

function onPointerDown(e: PointerEvent) {
  pointer.down = true
  pointer.x = e.clientX
  pointer.y = e.clientY
}

function onPointerUp(e: PointerEvent) {
  pointer.down = false
  pointer.x = e.clientX
  pointer.y = e.clientY
  tapped = true
}

function onPointerMove(e: PointerEvent) {
  pointer.x = e.clientX
  pointer.y = e.clientY
}

export function setupInput(): Input {
  window.addEventListener('keydown', onDown)
  window.addEventListener('keyup', onUp)
  window.addEventListener('pointerdown', onPointerDown)
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointermove', onPointerMove)
  return {
    keys,
    wasPressed: (k) => once.has(k.toLowerCase()),
    consume: (k) => {
      const lower = k.toLowerCase()
      const has = once.has(lower)
      once.delete(lower)
      return has
    },
    pointer,
    wasTapped: () => {
      const has = tapped
      tapped = false
      return has
    },
  }
}

export function teardownInput() {
  window.removeEventListener('keydown', onDown)
  window.removeEventListener('keyup', onUp)
  window.removeEventListener('pointerdown', onPointerDown)
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('pointermove', onPointerMove)
  once.clear()
  tapped = false
}

const INTERACTION_MAPPING = {
  interact: {
    keyboard: 'E',
    controller: 'A',
    touch: 'Tap',
  },
}

export function getInteractionPrompt(action: keyof typeof INTERACTION_MAPPING = 'interact') {
  const map = INTERACTION_MAPPING[action]
  if (!map) return ''
  return `${map.keyboard} / ${map.touch} (${map.controller})`
}
