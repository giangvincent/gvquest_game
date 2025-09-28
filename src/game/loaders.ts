import { Assets } from 'pixi.js'
import * as sound from '@pixi/sound'

export async function loadAllAssets() {
  Assets.add([
    { alias: 'tiles', src: '/assets/tileset.json' },
    { alias: 'hero', src: '/assets/hero.json' },
    { alias: 'npc', src: '/assets/npc.json' },
  ])
  await Assets.load(['tiles', 'hero', 'npc'])

  sound.sound.add('pickup', '/assets/sfx/pickup.wav')
  sound.sound.add('talk', '/assets/sfx/talk.wav')
  sound.sound.add('step', '/assets/sfx/step.wav')
}
