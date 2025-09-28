import { Application, Container } from 'pixi.js'
import { Viewport } from 'pixi-viewport'
import { setupInput, teardownInput, type Input } from './input'
import { loadAllAssets } from './loaders'
import { createTilemap } from './tilemap'
import { createSystems, type Systems } from './systems'

let app: Application | null = null
let viewport: Viewport | null = null
let root: Container | null = null
let systems: Systems | null = null
let input: Input | null = null

export function usePixi() {
  async function mountPixi(dom: HTMLElement) {
    app = new Application({
      resolution: Math.max(1, Math.min(window.devicePixelRatio, 2)),
      antialias: false,
      backgroundAlpha: 1,
      background: 0x0e0e10,
      autoDensity: true,
    })
    await app.init({ width: dom.clientWidth, height: dom.clientHeight })
    dom.appendChild(app.canvas)

    viewport = new Viewport({
      events: app.renderer.events,
      ticker: app.ticker,
      screenWidth: app.renderer.width,
      screenHeight: app.renderer.height,
      worldWidth: 2000,
      worldHeight: 2000,
    })
    app.stage.addChild(viewport)

    root = new Container()
    viewport.addChild(root)

    await loadAllAssets()

    const { player, world, colliders, npc } = createTilemap({ root })

    input = setupInput()
    systems = createSystems({
      app,
      viewport,
      player,
      world,
      colliders,
      npc,
      input: input,
    })

    resize()
    window.addEventListener('resize', resize)
  }

  function resize() {
    if (!app || !viewport) return
    const parent = app.canvas.parentElement
    if (!parent) return

    app.renderer.resize(parent.clientWidth, parent.clientHeight)
    viewport.resize(parent.clientWidth, parent.clientHeight, viewport.worldWidth, viewport.worldHeight)

    const scale = Math.floor(parent.clientHeight / 240) || 1
    viewport.setZoom(scale)
  }

  function destroyPixi() {
    window.removeEventListener('resize', resize)
    systems?.destroy()
    systems = null
    teardownInput()
    input = null
    app?.destroy(true)
    app = null
    viewport = null
    root = null
  }

  return { mountPixi, destroyPixi }
}
