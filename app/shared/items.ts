import {PowerType} from "./model/PowerUpModel"
import {ProjectileType} from "./model/ProjectileModel"

export interface Item {
	uses: number // how often it can be used before it's gone
	damage: number
	projectile?: ProjectileType // what it launches, an item without one is swung
	heal?: number // health it gives on pick up, an item with this is never carried
	icon?: string // image in the inventory
	held?: number // row in items.png, the image in the hand of the player
}

export const ITEMS: Record<PowerType, Item> = {
	[PowerType.ARROW]: {uses: 2, damage: 40, projectile: "ARROW", icon: "/img/bow.png", held: 2},
	[PowerType.BOOMERANG]: {uses: 3, damage: 20, projectile: "BOOMERANG", icon: "/img/boomerang.png", held: 3},
	[PowerType.BOMB]: {uses: 1, damage: 100, projectile: "BOMB", icon: "/img/bomb.png", held: 0},
	[PowerType.FIREBALL]: {uses: 2, damage: 45, projectile: "FIREBALL", icon: "/img/fireball.png", held: 4},
	[PowerType.SWORD]: {uses: 1, damage: 45, icon: "/img/sword.png", held: 1},
	[PowerType.HEALTH]: {uses: 1, damage: 0, heal: 25}
}
