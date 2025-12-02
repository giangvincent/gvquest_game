import { Container } from 'pixi.js'

export interface Scene {
  container: Container
  update(delta: number): void
  resize(width: number, height: number): void
  destroy(): void
}

export class SceneManager {
  private current: Scene | null = null
  private host: Container

  constructor(host?: Container) {
    this.host = host ?? new Container()
  }

  change(next: Scene) {
    if (this.current) {
      this.current.destroy()
      if (this.current.container.parent) {
        this.current.container.parent.removeChild(this.current.container)
      }
    }

    this.current = next
    this.host.addChild(next.container)
  }

  update(delta: number) {
    this.current?.update(delta)
  }

  resize(width: number, height: number) {
    this.current?.resize(width, height)
  }

  destroy() {
    if (this.current) {
      this.current.destroy()
      this.current = null
    }
    this.host.removeChildren()
  }

  get root() {
    return this.host
  }
}
