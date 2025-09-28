export type Input = {
  keys: Record<string, boolean>
  wasPressed(key: string): boolean
  consume(key: string): boolean
}

const keys: Record<string, boolean> = {}
const once = new Set<string>()

function onDown(e: KeyboardEvent) {
  const key = e.key.toLowerCase()
  keys[key] = true
  once.add(key)
}

function onUp(e: KeyboardEvent) {
  keys[e.key.toLowerCase()] = false
}

export function setupInput(): Input {
  window.addEventListener('keydown', onDown)
  window.addEventListener('keyup', onUp)
  return {
    keys,
    wasPressed: (k) => once.has(k.toLowerCase()),
    consume: (k) => {
      const lower = k.toLowerCase()
      const has = once.has(lower)
      once.delete(lower)
      return has
    },
  }
}

export function teardownInput() {
  window.removeEventListener('keydown', onDown)
  window.removeEventListener('keyup', onUp)
  once.clear()
}
