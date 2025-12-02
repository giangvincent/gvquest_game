import { Application, Container, Ticker } from 'pixi.js'
import { SceneManager } from './SceneManager'
import { BootScene } from './scenes/BootScene'
import { TitleScene } from './scenes/TitleScene'
import { HubScene } from './scenes/HubScene'
import { BattleScene } from './scenes/BattleScene'
import { MiniHubScene } from './scenes/MiniHubScene'
import { ExplorationScene } from './scenes/ExplorationScene'
import { CraftingScene } from './scenes/CraftingScene'

let app: Application | null = null
let root: Container | null = null
let sceneManager: SceneManager | null = null
let tickerHandler: ((ticker: Ticker) => void) | null = null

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

    root = new Container()
    app.stage.addChild(root)

    sceneManager = new SceneManager(root)

    const boot = new BootScene({
      onComplete: goTitleScene,
    })

    sceneManager.change(boot)

    tickerHandler = (ticker) => {
      const dt = ticker.deltaMS / 16.6667
      sceneManager?.update(dt)
    }
    app.ticker.add(tickerHandler)

    resize()
    window.addEventListener('resize', resize)
  }

  function resize() {
    if (!app || !sceneManager) return
    const parent = app.canvas.parentElement
    if (!parent) return

    app.renderer.resize(parent.clientWidth, parent.clientHeight)
    sceneManager.resize(parent.clientWidth, parent.clientHeight)
  }

  function destroyPixi() {
    window.removeEventListener('resize', resize)
    if (app && tickerHandler) {
      app.ticker.remove(tickerHandler)
      tickerHandler = null
    }
    sceneManager?.destroy()
    sceneManager = null
    app?.destroy(true)
    app = null
    root = null
  }

  function goTitleScene() {
    if (!sceneManager) return
    const title = new TitleScene({
      onStart: enterHubScene,
    })
    sceneManager.change(title)
    resize()
  }

  function enterHubScene() {
    if (!app || !sceneManager) return
    const hub = new HubScene({
      app,
      onBattle: enterBattleScene,
      onMiniHub: enterMiniHubScene,
      onExplore: enterExplorationScene,
      onCraft: enterCraftingScene,
    })
    sceneManager.change(hub)
    resize()
  }

  function enterBattleScene() {
    if (!sceneManager) return
    const battle = new BattleScene({
      onExit: enterHubScene,
    })
    sceneManager.change(battle)
    resize()
  }

  function enterMiniHubScene() {
    if (!sceneManager) return
    const miniHub = new MiniHubScene({
      onExit: enterHubScene,
    })
    sceneManager.change(miniHub)
    resize()
  }

  function enterExplorationScene() {
    if (!sceneManager) return
    const scene = new ExplorationScene({
      onExit: enterHubScene,
    })
    sceneManager.change(scene)
    resize()
  }

  function enterCraftingScene() {
    if (!sceneManager) return
    const scene = new CraftingScene({
      onExit: enterHubScene,
    })
    sceneManager.change(scene)
    resize()
  }

  return { mountPixi, destroyPixi }
}
