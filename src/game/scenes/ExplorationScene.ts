import { Container, Graphics, Text } from 'pixi.js'
import type { Scene } from '../SceneManager'
import { Localization } from '@/services/Localization'
import { useGameStore } from '@/stores/game'

type ExplorationSceneOptions = {
  onExit: () => void
}

type Card = {
  title: string
  description: string
  rewardItem: string
  rewardXp: number
}

export class ExplorationScene implements Scene {
  container = new Container()
  private cards: Graphics[] = []
  private backButton: Graphics
  private onExit: () => void
  private message: Text

  constructor(options: ExplorationSceneOptions) {
    this.onExit = options.onExit

    this.message = new Text('Explore and gather supplies', {
      fill: 0xffffff,
      fontSize: 14,
      fontFamily: 'Press Start 2P',
    })
    this.message.anchor.set(0.5)
    this.container.addChild(this.message)

    this.createCards(this.getSampleCards())

    this.backButton = this.createButton(Localization.t('ui.back'), () => this.onExit(), 140, 40)
    this.container.addChild(this.backButton)
  }

  update(_delta: number) {}

  resize(width: number, height: number) {
    const cx = width / 2
    const cy = height / 2
    this.message.position.set(cx, cy - 140)
    this.cards.forEach((card, i) => {
      card.position.set(cx - 170 + i * 180, cy - 60)
    })
    this.backButton.position.set(cx - 70, height - 70)
  }

  destroy() {
    this.cards.forEach((c) => c.removeAllListeners())
    this.backButton.removeAllListeners()
    this.container.destroy({ children: true })
  }

  private createCards(data: Card[]) {
    data.forEach((card) => {
      const node = new Graphics()
      node.beginFill(0x1d2937, 0.9)
      node.drawRoundedRect(0, 0, 160, 160, 10)
      node.endFill()
      node.cursor = 'pointer'
      node.eventMode = 'static'

      const title = new Text(card.title, {
        fill: 0xffffff,
        fontSize: 12,
        fontFamily: 'Press Start 2P',
        wordWrap: true,
        wordWrapWidth: 140,
      })
      title.position.set(10, 10)

      const desc = new Text(card.description, {
        fill: 0xc5f7ff,
        fontSize: 10,
        fontFamily: 'Press Start 2P',
        wordWrap: true,
        wordWrapWidth: 140,
      })
      desc.position.set(10, 50)

      const collect = this.createButton('Collect', () => this.collect(card), 120, 32)
      collect.position.set(20, 120)

      node.addChild(title, desc, collect)
      node.on('pointertap', () => this.collect(card))
      node.on('pointerover', () => (node.tint = 0x5c7cff))
      node.on('pointerout', () => (node.tint = 0xffffff))
      this.cards.push(node)
      this.container.addChild(node)
    })
  }

  private collect(card: Card) {
    const game = useGameStore()
    game.addItem(card.rewardItem)
    game.gainXp(card.rewardXp)
    this.message.text = `Collected ${card.rewardItem}! +${card.rewardXp} XP`
  }

  private createButton(label: string, onTap: () => void, width = 160, height = 40) {
    const btn = new Graphics()
    btn.beginFill(0x243042, 0.9)
    btn.drawRoundedRect(0, 0, width, height, 8)
    btn.endFill()
    btn.cursor = 'pointer'
    btn.eventMode = 'static'
    const text = new Text(label, {
      fill: 0xffffff,
      fontSize: 10,
      fontFamily: 'Press Start 2P',
      wordWrap: true,
      wordWrapWidth: width - 20,
    })
    text.anchor.set(0.5)
    text.position.set(width / 2, height / 2)
    btn.addChild(text)
    btn.on('pointertap', onTap)
    btn.on('pointerover', () => (btn.tint = 0x5c7cff))
    btn.on('pointerout', () => (btn.tint = 0xffffff))
    return btn
  }

  private getSampleCards(): Card[] {
    return [
      {
        title: 'Pick up water filter',
        description: 'A compact filter for clean water. Say: "Pick up water filter."',
        rewardItem: 'Water Filter',
        rewardXp: 10,
      },
      {
        title: 'Open crate',
        description: 'You find fiber and sand. Say: "Open crate."',
        rewardItem: 'Fiber',
        rewardXp: 8,
      },
      {
        title: 'Search toolkit',
        description: 'Grab a medkit and tape. Say: "Search toolkit."',
        rewardItem: 'Medkit',
        rewardXp: 12,
      },
    ]
  }
}
