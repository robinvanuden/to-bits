import ItemProjectile from "../ItemProjectile"
import Player from "../entity/Player"
import MapTile from "../../world/MapTile"
import {GRAVITY} from "../../constants"
import {DamageCause} from "../../../shared/model/DamageModel"
import {ITEMS} from "../../../shared/items"
import {PowerType} from "../../../shared/model/PowerUpModel"

export const BOOMERANG_SIZE = 8
export const BOOMERANG_SPEED = 10
export const BOOMERANG_GRAVITY = GRAVITY * .2

export default class Boomerang extends ItemProjectile {

	readonly type = "BOOMERANG"

	dx: number = 0
	dy: number = 0

	timeReturn: number = 350

	constructor(player: Player, now: number) {
		super(player, BOOMERANG_SIZE, BOOMERANG_SIZE, BOOMERANG_GRAVITY, ITEMS[PowerType.BOOMERANG].damage, BOOMERANG_SPEED * .5, now)
	}

	public shouldReturn = (now: number) => this.hasLifetime(this.timeReturn, now)

	public retrieve = (now: number) => {
		this.timeReturn = now - this.timeSpawned
	}

	public loopGravity = (delta: number, now: number) => {
		if (this.shouldReturn(now)) {
			this.x += this.dx * this.speed
			this.y += this.dy * this.speed
		} else {
			super.loopGravity(delta, now)
		}
	}

	public loopTerrain(solid: MapTile | undefined, _semi_solid: MapTile | undefined, now: number) {
		if (solid) this.retrieve(now)
	}

	public loopPlayer(player: Player, now: number): void {
		super.loopPlayer(player, now)
		if (this.shouldReturn(now) && this.isOwner(player)) {
			const dx = player.x - this.x
			const dy = player.y - this.y

			// Calculate the distance between this and player
			const distance = Math.sqrt(dx * dx + dy * dy)

			// Normalize the direction
			this.dx = dx / distance
			this.dy = dy / distance
		}
		if (this.hasLeftPlayer && this.isOwner(player) && this.collidesWith(player)) {
			this.remove()
			return
		}
		if (!this.isOwner(player) && this.collidesWith(player)) {
			player.damage(this.damage, DamageCause.ITEM, now, {projectile: this})
			this.remove()
			return
		}
	}

}