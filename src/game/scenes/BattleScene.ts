import { Container, Graphics, Text } from 'pixi.js'
import * as sound from '@pixi/sound'
import type { Scene } from '../SceneManager'
import { Localization } from '@/services/Localization'
import { PromptService, type CombatPrompt } from '@/services/PromptService'

type BattleSceneOptions = {
  onExit: () => void
}

const DEFAULT_PROMPT_TIME = 12
const STREAK_FOR_SHIELD = 3

export class BattleScene implements Scene {
  container = new Container()
  private onExit: () => void
  private prompts: CombatPrompt[] = []
  private currentPrompt: CombatPrompt | null = null
  private promptIndex = 0
  private bossHp = 5
  private playerHp = 3
  private timerRemaining = DEFAULT_PROMPT_TIME
  private streak = 0
  private shieldReady = false
  private battleOver = false
  private loadingText: Text
  private questionText: Text
  private statusText: Text
  private timerText: Text
  private streakText: Text
  private resultText: Text
  private buttons: Graphics[] = []
  private backButton: Graphics
  private openContainer: Container
  private openButton!: Graphics

  constructor(options: BattleSceneOptions) {
    this.onExit = options.onExit

    this.loadingText = new Text(Localization.t('ui.loading', { progress: '...' }), {
      fill: 0xc5f7ff,
      fontSize: 12,
      fontFamily: 'Press Start 2P',
    })
    this.loadingText.anchor.set(0.5)

    this.questionText = new Text('', {
      fill: 0xffffff,
      fontSize: 14,
      fontFamily: 'Press Start 2P',
      wordWrap: true,
      wordWrapWidth: 420,
    })
    this.questionText.anchor.set(0.5)

    this.statusText = new Text('', {
      fill: 0xc5f7ff,
      fontSize: 12,
      fontFamily: 'Press Start 2P',
    })
    this.statusText.anchor.set(0.5, 0)

    this.timerText = new Text('', {
      fill: 0xf7e279,
      fontSize: 12,
      fontFamily: 'Press Start 2P',
    })
    this.timerText.anchor.set(0.5, 0)

    this.streakText = new Text('', {
      fill: 0x7cf7a5,
      fontSize: 12,
      fontFamily: 'Press Start 2P',
    })
    this.streakText.anchor.set(0.5, 0)

    this.resultText = new Text('', {
      fill: 0xf7e279,
      fontSize: 14,
      fontFamily: 'Press Start 2P',
    })
    this.resultText.anchor.set(0.5)

    this.backButton = this.createButton(Localization.t('ui.back'), () => this.onExit())
    this.openContainer = this.createOpenResponseStub()

    this.container.addChild(
      this.loadingText,
      this.questionText,
      this.statusText,
      this.timerText,
      this.streakText,
      this.resultText,
      this.backButton,
      this.openContainer,
    )
    this.createChoiceButtons()
    this.loadPrompts()
  }

  update(delta: number) {
    this.tickTimer(delta)
  }

  resize(width: number, height: number) {
    const cx = width / 2
    const cy = height / 2
    this.loadingText.position.set(cx, cy - 40)
    this.questionText.position.set(cx, cy - 100)
    this.statusText.position.set(cx, cy - 60)
    this.timerText.position.set(cx, cy - 40)
    this.streakText.position.set(cx, cy - 20)
    this.resultText.position.set(cx, cy + 140)

    const buttonStartY = cy + 10
    this.buttons.forEach((btn, i) => {
      btn.position.set(cx - 120, buttonStartY + i * 60)
    })

    this.openContainer.position.set(cx - 120, cy + 40)
    this.backButton.position.set(cx - 60, height - 70)
  }

  destroy() {
    this.buttons.forEach((btn) => btn.removeAllListeners())
    this.backButton.removeAllListeners()
    this.openButton.removeAllListeners()
    this.container.destroy({ children: true })
  }

  private async loadPrompts() {
    this.loadingText.visible = true
    this.questionText.visible = false
    try {
      const adaptive = PromptService.getAdaptiveState()
      this.prompts = await PromptService.fetchPrompts({ level: adaptive.level, topic: adaptive.topic })
    } catch (err) {
      console.warn('Failed to load prompts', err)
    } finally {
      this.loadingText.visible = false
      this.questionText.visible = true
      if (!this.prompts.length) {
        this.prompts.push({
          id: 'fallback',
          question: 'Placeholder prompt',
          choices: ['A', 'B', 'C'],
          correctIndex: 0,
          timeLimit: DEFAULT_PROMPT_TIME,
        })
      }
      this.setPromptByIndex()
    }
  }

  private setPromptByIndex() {
    this.currentPrompt = this.prompts[this.promptIndex % this.prompts.length] ?? null
    this.resultText.text = ''
    if (!this.currentPrompt) return
    this.timerRemaining = this.currentPrompt.timeLimit ?? DEFAULT_PROMPT_TIME
    this.configureUiForPrompt(this.currentPrompt)
    this.updateStatus()
    this.updateTimerText()
    this.updateStreakText()
    this.playPromptAudio(this.currentPrompt)
  }

  private createChoiceButtons() {
    for (let i = 0; i < 3; i += 1) {
      const btn = this.createButton('', () => this.handleChoice(i))
      this.buttons.push(btn)
      this.container.addChild(btn)
    }
  }

  private createButton(label: string, onTap: () => void, width = 240, height = 50) {
    const btn = new Graphics()
    btn.beginFill(0x243042, 0.9)
    btn.drawRoundedRect(0, 0, width, height, 8)
    btn.endFill()
    btn.cursor = 'pointer'
    btn.eventMode = 'static'
    const text = new Text(label, {
      fill: 0xffffff,
      fontSize: 12,
      fontFamily: 'Press Start 2P',
    })
    text.anchor.set(0.5)
    text.position.set(width / 2, height / 2)
    btn.addChild(text)
    btn.on('pointertap', onTap)
    btn.on('pointerover', () => (btn.tint = 0x5c7cff))
    btn.on('pointerout', () => (btn.tint = 0xffffff))
    return btn
  }

  private configureUiForPrompt(prompt: CombatPrompt) {
    this.questionText.text = prompt.question

    const hasChoices = Boolean(prompt.choices && prompt.choices.length)
    this.buttons.forEach((btn, idx) => {
      const text = btn.children[0] as Text
      const label = prompt.choices?.[idx] ?? ''
      text.text = label
      btn.alpha = hasChoices ? (label ? 1 : 0.2) : 0.2
      btn.eventMode = hasChoices && label ? 'static' : 'none'
      btn.visible = hasChoices
    })

    this.openContainer.visible = Boolean(prompt.openResponse)
    if (prompt.openResponse) {
      const label = this.openContainer.getChildAt(0) as Text
      label.text = Localization.t('battle.openPrompt')
    }
  }

  private handleChoice(choiceIndex: number) {
    if (this.battleOver) return
    const prompt = this.currentPrompt
    if (!prompt || !prompt.choices || prompt.choices.length === 0) return
    const correct = choiceIndex === (prompt.correctIndex ?? -1)
    this.resolveOutcome(correct)
  }

  private handleOpenResponse() {
    if (this.battleOver) return
    this.resolveOutcome(true)
  }

  private resolveOutcome(success: boolean) {
    if (this.battleOver) return
    if (success) {
      this.streak += 1
      let damage = 1
      if (this.shieldReady) {
        damage = 2
        this.shieldReady = false
        this.streak = 0
        this.resultText.text = Localization.t('battle.shieldUsed')
      } else {
        this.resultText.text = Localization.t('ui.victory')
      }
      if (!this.shieldReady && this.streak >= STREAK_FOR_SHIELD) {
        this.shieldReady = true
        this.resultText.text = Localization.t('battle.shieldReady')
      }
      this.bossHp = Math.max(0, this.bossHp - damage)
      this.playHitSound()
    } else {
      this.playerHp = Math.max(0, this.playerHp - 1)
      this.streak = 0
      this.shieldReady = false
      this.resultText.text = Localization.t('ui.defeat')
      this.playMissSound()
    }

    this.updateStatus()
    this.updateStreakText()

    if (this.bossHp === 0 || this.playerHp === 0) {
      this.finishBattle()
      return
    }

    this.promptIndex += 1
    PromptService.recordOutcome(success)
    this.setPromptByIndex()
  }

  private updateStatus() {
    const bossLabel = Localization.t('ui.bossHp')
    const playerLabel = Localization.t('ui.playerHp')
    this.statusText.text = `${bossLabel}: ${this.bossHp}  |  ${playerLabel}: ${this.playerHp}`
  }

  private updateTimerText() {
    const timeLabel = Localization.t('battle.timer')
    this.timerText.text = `${timeLabel}: ${Math.max(0, this.timerRemaining).toFixed(1)}s`
  }

  private updateStreakText() {
    const streakLabel = Localization.t('battle.streak')
    const shieldLabel = this.shieldReady ? ` (${Localization.t('battle.shieldReady')})` : ''
    this.streakText.text = `${streakLabel}: ${this.streak}${shieldLabel}`
  }

  private tickTimer(delta: number) {
    if (this.battleOver || !this.currentPrompt) return
    const dtSeconds = delta / 60
    this.timerRemaining = Math.max(0, this.timerRemaining - dtSeconds)
    this.updateTimerText()
    if (this.timerRemaining <= 0) {
      this.resolveOutcome(false)
    }
  }

  private finishBattle() {
    this.battleOver = true
    this.buttons.forEach((btn) => (btn.eventMode = 'none'))
    this.openButton.eventMode = 'none'
    const victory = this.bossHp === 0
    this.resultText.text = victory ? Localization.t('ui.victory') : Localization.t('ui.defeat')
  }

  private playPromptAudio(prompt: CombatPrompt) {
    const alias = prompt.audioAlias
    if (!alias) return
    if (sound.sound.exists(alias)) {
      sound.sound.play(alias, { volume: 0.7 })
    }
  }

  private playHitSound() {
    if (sound.sound.exists('pickup')) sound.sound.play('pickup', { volume: 0.8 })
  }

  private playMissSound() {
    if (sound.sound.exists('step')) sound.sound.play('step', { volume: 0.5 })
  }

  private createOpenResponseStub() {
    const group = new Container()
    group.visible = false

    const label = new Text(Localization.t('battle.openPrompt'), {
      fill: 0xffffff,
      fontSize: 12,
      fontFamily: 'Press Start 2P',
      wordWrap: true,
      wordWrapWidth: 240,
    })
    label.anchor.set(0, 0)
    label.position.set(0, 0)

    this.openButton = this.createButton(Localization.t('battle.submit'), () => this.handleOpenResponse(), 160, 44)
    this.openButton.position.set(0, 40)

    group.addChild(label, this.openButton)
    return group
  }
}
