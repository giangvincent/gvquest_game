import { Container, Graphics, Text } from 'pixi.js'
import type { Scene } from '../SceneManager'
import { Localization } from '@/services/Localization'
import { useGameStore } from '@/stores/game'

type CraftingSceneOptions = {
  onExit: () => void
}

type Recipe = {
  pieces: [string, string]
  sentence: string
  result: string
  xp: number
}

export class CraftingScene implements Scene {
  container = new Container()
  private onExit: () => void
  private pieceButtons: Graphics[] = []
  private selected: string[] = []
  private resultText: Text
  private backButton: Graphics
  private combineButton: Graphics
  private slots: Graphics[] = []

  constructor(options: CraftingSceneOptions) {
    this.onExit = options.onExit

    const title = new Text(Localization.t('ui.crafting'), {
      fill: 0xffffff,
      fontSize: 16,
      fontFamily: 'Press Start 2P',
    })
    title.anchor.set(0.5)
    title.position.set(0, -140)
    this.container.addChild(title)

    this.createSlots()
    this.createPieceButtons(this.getPieces())

    this.combineButton = this.createButton('Combine', () => this.combine(), 140, 40)
    this.container.addChild(this.combineButton)

    this.backButton = this.createButton(Localization.t('ui.back'), () => this.onExit(), 140, 40)
    this.container.addChild(this.backButton)

    this.resultText = new Text('', {
      fill: 0xc5f7ff,
      fontSize: 12,
      fontFamily: 'Press Start 2P',
      wordWrap: true,
      wordWrapWidth: 280,
    })
    this.resultText.anchor.set(0.5, 0)
    this.container.addChild(this.resultText)
  }

  update(_delta: number) {}

  resize(width: number, height: number) {
    const cx = width / 2
    const cy = height / 2

    this.container.position.set(cx, cy)

    this.pieceButtons.forEach((btn, i) => {
      const row = Math.floor(i / 3)
      const col = i % 3
      btn.position.set(-200 + col * 140, -60 + row * 70)
    })

    if (this.slots[0]) this.slots[0].position.set(60, -60)
    if (this.slots[1]) this.slots[1].position.set(220, -60)
    this.combineButton.position.set(110, 60)
    this.resultText.position.set(160, 110)
    this.backButton.position.set(-70, height / 2 - cy - 70)
  }

  destroy() {
    this.pieceButtons.forEach((b) => b.removeAllListeners())
    this.combineButton.removeAllListeners()
    this.backButton.removeAllListeners()
    this.container.destroy({ children: true })
  }

  private createSlots() {
    for (let i = 0; i < 2; i += 1) {
      const slot = new Graphics()
      slot.lineStyle(2, 0x5c7cff, 0.6)
      slot.beginFill(0x1a2433, 0.5)
      slot.drawRoundedRect(0, 0, 140, 50, 8)
      slot.endFill()
      this.slots.push(slot)
      this.container.addChild(slot)
    }
  }

  private createPieceButtons(pieces: string[]) {
    pieces.forEach((piece) => {
      const btn = this.createButton(piece, () => this.selectPiece(piece), 120, 40)
      this.pieceButtons.push(btn)
      this.container.addChild(btn)
    })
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

  private selectPiece(piece: string) {
    if (this.selected.length >= 2) this.selected.shift()
    this.selected.push(piece)
    this.updateSlots()
  }

  private updateSlots() {
    this.slots.forEach((slot, i) => {
      slot.removeChildren()
      const label = this.selected[i]
      if (label) {
        const text = new Text(label, {
          fill: 0xffffff,
          fontSize: 10,
          fontFamily: 'Press Start 2P',
        })
        text.position.set(10, 14)
        slot.addChild(text)
      }
    })
  }

  private combine() {
    if (this.selected.length < 2) {
      this.resultText.text = 'Choose two pieces to craft.'
      return
    }

    const crafted = this.tryCraft(this.selected[0]!, this.selected[1]!)
    if (crafted) {
      const game = useGameStore()
      game.addItem(crafted.result)
      game.gainXp(crafted.xp)
      this.resultText.text = `${crafted.sentence} => ${crafted.result} (+${crafted.xp} XP)`
      this.selected = []
      this.updateSlots()
    } else {
      this.resultText.text = 'That combination does not craft anything.'
    }
  }

  private tryCraft(a: string, b: string): Recipe | null {
    const match = this.getRecipes().find(
      (r) => (r.pieces[0] === a && r.pieces[1] === b) || (r.pieces[0] === b && r.pieces[1] === a),
    )
    return match ?? null
  }

  private getRecipes(): Recipe[] {
    return [
      {
        pieces: ['Sand', 'Fiber'],
        sentence: 'Mix sand + fiber to make a filter.',
        result: 'Water Filter',
        xp: 20,
      },
      {
        pieces: ['Medkit', 'Tape'],
        sentence: 'Combine medkit + tape to secure supplies.',
        result: 'Secured Medkit',
        xp: 15,
      },
    ]
  }

  private getPieces(): string[] {
    return ['Sand', 'Fiber', 'Medkit', 'Tape', 'Water', 'Flask']
  }
}
