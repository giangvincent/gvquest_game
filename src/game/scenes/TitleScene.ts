import { Container, Graphics, Text } from 'pixi.js'
import type { Scene } from '../SceneManager'
import { Localization } from '@/services/Localization'

type TitleSceneOptions = {
  onStart: () => void
}

export class TitleScene implements Scene {
  container = new Container()
  private onStart: () => void
  private startButton = new Graphics()
  private startLabel = new Text(Localization.t('ui.start'), {
    fill: 0x0e0e10,
    fontSize: 14,
    fontFamily: 'Press Start 2P',
  })
  private title = new Text(Localization.t('ui.title'), {
    fill: 0xffffff,
    fontSize: 20,
    fontFamily: 'Press Start 2P',
  })

  constructor(options: TitleSceneOptions) {
    this.onStart = options.onStart
    this.title.anchor.set(0.5)
    this.startLabel.anchor.set(0.5)
    this.drawButton()
    this.startButton.addChild(this.startLabel)
    this.container.addChild(this.title, this.startButton)
    this.attachHandlers()
  }

  update(_delta: number) {}

  resize(width: number, height: number) {
    const cx = width / 2
    const cy = height / 2
    this.title.position.set(cx, cy - 48)
    this.startButton.position.set(cx - 70, cy - 12)
  }

  destroy() {
    this.startButton.removeAllListeners()
    this.container.destroy({ children: true })
  }

  private drawButton() {
    this.startButton.clear()
    this.startButton.beginFill(0x7cf7a5, 0.9)
    this.startButton.drawRoundedRect(0, 0, 140, 40, 6)
    this.startButton.endFill()
    this.startButton.cursor = 'pointer'
    this.startButton.eventMode = 'static'
  }

  private attachHandlers() {
    this.startButton.on('pointertap', () => this.onStart())
    this.startButton.on('pointerover', () => this.startButton.tint = 0xc9ffdf)
    this.startButton.on('pointerout', () => this.startButton.tint = 0xffffff)
  }
}
