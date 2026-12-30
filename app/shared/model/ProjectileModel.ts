export type ProjectileType = "ARROW" | "BOMB" | "BOOMERANG" | "FIREBALL"

export interface ExplosionModel {
  x: number
  y: number
  w: number
  h: number
}

export default interface ProjectileModel {
  id: string
  p: string
  t: ProjectileType
  s: number
  x: number
  y: number
  vx: number
  vy: number
  w: number
  h: number
  e: ExplosionModel | undefined
}