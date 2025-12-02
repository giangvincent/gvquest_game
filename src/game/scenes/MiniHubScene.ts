import { Container, Graphics, Text } from 'pixi.js'
import type { Scene } from '../SceneManager'
import { Localization } from '@/services/Localization'

type MiniHubSceneOptions = {
  onExit: () => void
}

export class MiniHubScene implements Scene {
  container = new Container()
  private onExit: () => void
  private backButton: Graphics

  constructor({ onExit }: MiniHubSceneOptions) {
    this.onExit = onExit

    const label = new Text(Localization.t('ui.placeholderMini'), {
      fill: 0xffffff,
      fontSize: 14,
      fontFamily: 'Press Start 2P',
    })
    label.anchor.set(0.5)
    this.container.addChild(label)

    this.backButton = this.createButton(Localization.t('ui.back'), () => this.onExit())
    this.container.addChild(this.backButton)
  }

  update(_delta: number) {}

  resize(width: number, height: number) {
    const cx = width / 2
    const cy = height / 2
    if (this.container.children[0]) {
      this.container.children[0].position.set(cx, cy - 40)
    }
    this.backButton.position.set(cx - 60, cy + 20)
  }

  destroy() {
    this.backButton.removeAllListeners()
    this.container.destroy({ children: true })
  }

  private createButton(label: string, onTap: () => void) {
    const btn = new Graphics()
    btn.beginFill(0x243042, 0.9)
    btn.drawRoundedRect(0, 0, 140, 40, 6)
    btn.endFill()
    btn.cursor = 'pointer'
    btn.eventMode = 'static'
    const text = new Text(label, {
      fill: 0xffffff,
      fontSize: 12,
      fontFamily: 'Press Start 2P',
    })
    text.anchor.set(0.5)
    text.position.set(70, 20)
    btn.addChild(text)
    btn.on('pointertap', onTap)
    btn.on('pointerover', () => (btn.tint = 0x5c7cff))
    btn.on('pointerout', () => (btn.tint = 0xffffff))
    return btn
  }
}
