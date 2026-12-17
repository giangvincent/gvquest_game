import { Container, Graphics, Text } from 'pixi.js'
import { Viewport } from 'pixi-viewport'
import type { Application } from 'pixi.js'
import type { Scene } from '../SceneManager'
import { createDesertMap } from '../desertMap'
import { createSystems, type Systems } from '../systems'
import { setupInput, teardownInput, type Input } from '../input'
import { Localization } from '@/services/Localization'

type HubSceneOptions = {
  app: Application
  onBattle: () => void
  onMiniHub: () => void
  onExplore: () => void
  onCraft: () => void
}

export class HubScene implements Scene {
  container = new Container()
  private viewport: Viewport
  private systems: Systems | null = null
  private input: Input | null = null
  private root = new Container()
  private overlay = new Container()
  private battleButton: Graphics
  private trainingButton: Graphics
  private miniHubButton: Graphics
  private exploreButton: Graphics
  private craftButton: Graphics

  constructor({ app, onBattle, onMiniHub, onExplore, onCraft }: HubSceneOptions) {
    this.viewport = new Viewport({
      events: app.renderer.events,
      ticker: app.ticker,
      screenWidth: app.renderer.width,
      screenHeight: app.renderer.height,
      worldWidth: 2000,
      worldHeight: 2000,
    })

    this.container.addChild(this.viewport)
    this.viewport.addChild(this.root)
    this.container.addChild(this.overlay)

    this.input = setupInput()

    const { player, world, colliders, npc } = createDesertMap({ root: this.root })

    this.systems = createSystems({
      app,
      viewport: this.viewport,
      player,
      world,
      colliders,
      npc,
      input: this.input,
    })

    this.battleButton = this.createButton(Localization.t('ui.mainQuest'), onBattle)
    this.trainingButton = this.createButton(Localization.t('ui.training'), onBattle)
    this.miniHubButton = this.createButton(Localization.t('ui.miniHub'), onMiniHub)
    this.exploreButton = this.createButton(Localization.t('ui.exploration'), onExplore)
    this.craftButton = this.createButton(Localization.t('ui.crafting'), onCraft)

    this.overlay.addChild(
      this.battleButton,
      this.trainingButton,
      this.miniHubButton,
      this.exploreButton,
      this.craftButton,
    )
  }

  update(_delta: number) {}

  resize(width: number, height: number) {
    this.viewport.resize(width, height, this.viewport.worldWidth, this.viewport.worldHeight)
    const scale = Math.floor(height / 240) || 1
    this.viewport.setZoom(scale)

    const cx = width - 200
    const cy = 40
    const spacing = 60
    this.battleButton.position.set(cx - 80, cy)
    this.trainingButton.position.set(cx - 80, cy + spacing)
    this.miniHubButton.position.set(cx - 80, cy + spacing * 2)
    this.exploreButton.position.set(cx - 80, cy + spacing * 3)
    this.craftButton.position.set(cx - 80, cy + spacing * 4)
  }

  destroy() {
    this.systems?.destroy()
    this.systems = null
    teardownInput()
    this.input = null
    this.overlay.removeChildren().forEach((child) => {
      if (child instanceof Graphics) child.removeAllListeners()
    })
    this.container.destroy({ children: true })
  }

  private createButton(label: string, onTap: () => void) {
    const btn = new Graphics()
    btn.beginFill(0x243042, 0.9)
    btn.drawRoundedRect(0, 0, 160, 50, 8)
    btn.endFill()
    btn.cursor = 'pointer'
    btn.eventMode = 'static'
    const text = new Text(label, {
      fill: 0xffffff,
      fontSize: 12,
      fontFamily: 'Press Start 2P',
    })
    text.anchor.set(0.5)
    text.position.set(80, 25)
    btn.addChild(text)
    btn.on('pointertap', onTap)
    btn.on('pointerover', () => (btn.tint = 0x5c7cff))
    btn.on('pointerout', () => (btn.tint = 0xffffff))
    return btn
  }
}
