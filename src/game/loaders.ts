import { Assets } from 'pixi.js'
import * as sound from '@pixi/sound'

export type LoadAssetsOptions = {
  onProgress?: (progress: number) => void
}

export async function loadAllAssets(options: LoadAssetsOptions = {}) {
  const manifest = await loadManifest()
  await Assets.init({ manifest })
  await Assets.loadBundle('core', options.onProgress)
  registerSounds()

  // Bitmap font is now available via Assets.get('font_ui')
}

async function loadManifest() {
  const res = await fetch('/assets/manifest.json')
  if (!res.ok) {
    throw new Error(`Failed to load asset manifest: ${res.status}`)
  }
  return res.json()
}

function registerSounds() {
  const pairs = [
    { manifestId: 'sfx_step', soundId: 'step' },
    { manifestId: 'sfx_talk', soundId: 'talk' },
    { manifestId: 'sfx_pickup', soundId: 'pickup' },
  ]

  for (const pair of pairs) {
    const asset = Assets.get(pair.manifestId)
    if (asset) {
      sound.sound.add(pair.soundId, asset as sound.Sound)
    } else {
      // Fallback to direct path so missing manifest entries do not break playback
      sound.sound.add(pair.soundId, `/assets/sfx/${pair.soundId}.wav`)
    }
  }
}
