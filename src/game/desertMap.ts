import { AnimatedSprite, Assets, Container, Graphics, Rectangle, Spritesheet, Texture } from 'pixi.js'

const TILE = 16

// 0: sand, 1: sand_rocks, 2: river_straight, 3: river_corner, 4: crystal
const MAP: number[][] = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 2, 2, 2, 2, 2, 3, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 2, 0, 4, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 3, 2, 2, 2, 2, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
]

type CreateDesertMapArgs = { root: Container }

export function createDesertMap({ root }: CreateDesertMapArgs) {
  const world = new Container()
  root.addChild(world)

  const colliders: Rectangle[] = []

  const desertSheet = Assets.get('desert_tiles') as Spritesheet
  const textures = {
    sand: desertSheet.textures['sand'] || Texture.WHITE,
    sand_rocks: desertSheet.textures['sand_rocks'] || Texture.WHITE,
    river_straight: desertSheet.textures['river_straight'] || Texture.WHITE,
    river_corner: desertSheet.textures['river_corner'] || Texture.WHITE,
    crystal: desertSheet.textures['crystal'] || Texture.WHITE,
  }

  for (let y = 0; y < MAP.length; y += 1) {
    const row = MAP[y]!
    for (let x = 0; x < row.length; x += 1) {
      const tileType = row[x]!
      const px = x * TILE
      const py = y * TILE

      // Base sand for everything
      const bg = new Graphics().texture(textures.sand, 0, 0, TILE, TILE)
      bg.x = px
      bg.y = py
      world.addChild(bg)

      if (tileType === 1) { // Rocks (Wall)
        const rock = new Graphics().texture(textures.sand_rocks, 0, 0, TILE, TILE)
        rock.x = px
        rock.y = py
        world.addChild(rock)
        colliders.push(new Rectangle(px, py, TILE, TILE))
      } else if (tileType === 2) { // River Straight
        const river = new Graphics().texture(textures.river_straight, 0, 0, TILE, TILE)
        river.x = px
        river.y = py
        world.addChild(river)
        // River is walkable? Let's say yes for now, or maybe slow down. No collider.
      } else if (tileType === 3) { // River Corner
        const river = new Graphics().texture(textures.river_corner, 0, 0, TILE, TILE)
        river.x = px
        river.y = py
        world.addChild(river)
      } else if (tileType === 4) { // Crystal
        const crystal = new Graphics().texture(textures.crystal, 0, 0, TILE, TILE)
        crystal.x = px
        crystal.y = py
        world.addChild(crystal)
        colliders.push(new Rectangle(px, py, TILE, TILE)) // Crystal is solid
      }
    }
  }

  const heroSheet = Assets.get('tree_sprite') as Spritesheet | undefined
  const heroFrames = heroSheet?.animations?.walk ?? []
  const player = new AnimatedSprite(heroFrames.length ? heroFrames : [Texture.WHITE])
  player.width = TILE
  player.height = TILE
  player.x = 2 * TILE
  player.y = 2 * TILE
  player.animationSpeed = 0.15
  player.play()
  world.addChild(player)

  // No NPC for now in desert
  const npc = new AnimatedSprite([Texture.EMPTY])

  return { player, world, colliders, npc }
}
