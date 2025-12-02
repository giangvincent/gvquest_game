import { AnimatedSprite, Assets, Container, Graphics, Rectangle, Spritesheet, Texture } from 'pixi.js'

const TILE = 16

const MAP: number[][] = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
]

type CreateTilemapArgs = { root: Container }

export function createTilemap({ root }: CreateTilemapArgs) {
  const world = new Container()
  root.addChild(world)

  const floor = new Graphics()
  const colliders: Rectangle[] = []

  for (let y = 0; y < MAP.length; y += 1) {
    const row = MAP[y]!
    for (let x = 0; x < row.length; x += 1) {
      const tile = row[x]!
      const px = x * TILE
      const py = y * TILE

      if (tile === 0) {
        floor.beginFill(0x2b2b34).drawRect(px, py, TILE, TILE).endFill()
      } else {
        const wall = new Graphics().beginFill(0x1a1a22).drawRect(px, py, TILE, TILE).endFill()
        world.addChild(wall)
        colliders.push(new Rectangle(px, py, TILE, TILE))
      }
    }
  }

  world.addChildAt(floor, 0)

  const heroSheet = Assets.get('tree_sprite') as Spritesheet | undefined
  const heroFrames = heroSheet?.animations?.walk ?? []
  const player = new AnimatedSprite(heroFrames.length ? heroFrames : [Texture.WHITE])
  player.width = TILE
  player.height = TILE
  player.x = 3 * TILE
  player.y = 3 * TILE
  player.animationSpeed = 0.15
  player.play()
  world.addChild(player)

  const npcSheet = Assets.get('npc') as Spritesheet | undefined
  const npcFrames = npcSheet?.animations?.idle ?? []
  const npc = new AnimatedSprite(npcFrames.length ? npcFrames : [Texture.WHITE])
  npc.width = TILE
  npc.height = TILE
  npc.x = 10 * TILE
  npc.y = 3 * TILE
  npc.animationSpeed = 0.08
  npc.play()
  world.addChild(npc)

  return { player, world, colliders, npc }
}
