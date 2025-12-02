import { Application, Rectangle, Ticker } from 'pixi.js'
import { Viewport } from 'pixi-viewport'
import type { AnimatedSprite, Container } from 'pixi.js'
import type { Input } from './input'
import * as sound from '@pixi/sound'
import { Localization } from '@/services/Localization'
import { useGameStore } from '@/stores/game'

export type Systems = { destroy(): void }

type SystemsContext = {
  app: Application
  viewport: Viewport
  player: AnimatedSprite
  npc: AnimatedSprite
  world: Container
  colliders: Rectangle[]
  input: Input
}

let stepTimer = 0

export function createSystems(ctx: SystemsContext): Systems {
  const speed = 60
  const ticker = ctx.app.ticker

  ctx.viewport.follow(ctx.player, { speed: 0.2 })

  const tick = (tickerInstance: Ticker) => {
    const dt = tickerInstance.deltaTime / 60
    tickMove(ctx, speed * dt)
    tickInteraction(ctx)
  }

  ticker.add(tick)

  function destroy() {
    ticker.remove(tick)
  }

  return { destroy }
}

function tickMove(ctx: SystemsContext, deltaPixels: number) {
  const { input, player, colliders } = ctx
  let vx = 0
  let vy = 0

  if (input.keys['arrowleft'] || input.keys['a']) vx = -1
  if (input.keys['arrowright'] || input.keys['d']) vx = 1
  if (input.keys['arrowup'] || input.keys['w']) vy = -1
  if (input.keys['arrowdown'] || input.keys['s']) vy = 1

  if (vx && vy) {
    const k = 0.7071
    vx *= k
    vy *= k
  }

  const nx = player.x + vx * deltaPixels
  const ny = player.y + vy * deltaPixels

  const size = player.width
  const nextRect = new Rectangle(nx, ny, size, size)
  const hit = colliders.some((rect) => rect.intersects(nextRect))

  if (!hit) {
    player.x = nx
    player.y = ny
    if (vx || vy) tryStepSound()
  }
}

function tickInteraction(ctx: SystemsContext) {
  const { input, player, npc } = ctx
  const dx = npc.x - player.x
  const dy = npc.y - player.y
  const near = dx * dx + dy * dy <= 18 * 18

  if (near && input.consume('e')) {
    if (sound.sound.exists('talk')) {
      sound.sound.play('talk', { volume: 0.6 })
    }
    const game = useGameStore()
    const lines = Localization.dual('npc.greeting')
    const hint = Localization.dual('npc.hint')
    game.showSubtitle({ primary: `${lines.primary} ${hint.primary}`.trim(), secondary: `${lines.secondary} ${hint.secondary}`.trim() })
  }
}

function tryStepSound() {
  if (stepTimer > 0) {
    stepTimer -= 1
    return
  }

  stepTimer = 8
  if (sound.sound.exists('step')) {
    sound.sound.play('step', { volume: 0.2 })
  }
}
