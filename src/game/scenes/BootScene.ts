import { Container, Graphics, Text } from 'pixi.js'
import type { Scene } from '../SceneManager'
import { loadAllAssets, type LoadAssetsOptions } from '../loaders'
import { Localization } from '@/services/Localization'

type BootSceneOptions = {
  onComplete: () => void
}

export class BootScene implements Scene {
  container = new Container()
  private bar = new Graphics()
  private frame = new Graphics()
  private status = new Text('Loading...', {
    fill: 0xffffff,
    fontSize: 14,
    fontFamily: 'Press Start 2P',
  })
  private onComplete: () => void
  private barWidth = 240

  constructor(options: BootSceneOptions) {
    this.onComplete = options.onComplete
    this.status.anchor.set(0.5)
    this.container.addChild(this.frame, this.bar, this.status)
    this.drawFrame()
    this.startLoading()
  }

  update(_delta: number) {}

  resize(width: number, height: number) {
    const cx = width / 2
    const cy = height / 2
    this.frame.position.set(cx - this.barWidth / 2 - 4, cy - 10)
    this.bar.position.set(cx - this.barWidth / 2 - 2, cy - 8)
    this.status.position.set(cx, cy + 24)
  }

  destroy() {
    this.container.destroy({ children: true })
  }

  private drawFrame() {
    this.frame.clear()
    this.frame.lineStyle(2, 0xffffff, 0.5)
    this.frame.drawRoundedRect(0, 0, this.barWidth + 8, 20, 4)
    this.frame.endFill()
  }

  private async startLoading() {
    const options: LoadAssetsOptions = { onProgress: (progress) => this.onProgress(progress) }
    await loadAllAssets(options)
    this.onProgress(1)
    this.onComplete()
  }

  private onProgress(progress: number) {
    const clamped = Math.max(0, Math.min(1, progress))
    const filledWidth = (this.barWidth - 4) * clamped

    this.bar.clear()
    this.bar.beginFill(0x7cf7a5, 0.9)
    this.bar.drawRoundedRect(2, 2, filledWidth, 16, 3)
    this.bar.endFill()

    const pct = Math.round(clamped * 100)
    const progressLabel = `${pct}%`
    this.status.text = Localization.t('ui.loading', { progress: progressLabel })
  }
}
