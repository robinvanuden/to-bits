import ItemProjectile from "../ItemProjectile"
import Player from "../entity/Player"
import Bomb from "../entity/Bomb"
import Projectile from "../Projectile"
import {GRAVITY} from "../../constants"
import {DamageCause} from "../../../shared/model/DamageModel"
import {ITEMS} from "../../../shared/items"
import {PowerType} from "../../../shared/model/PowerUpModel"

export const FIREBALL_SIZE = 14
export const FIREBALL_SPEED = 7.5
export const FIREBALL_GRAVITY = GRAVITY * .1

export default class Fireball extends ItemProjectile {

	readonly type = "FIREBALL"

	constructor(player: Player, now: number) {
		super(player, FIREBALL_SIZE, FIREBALL_SIZE, FIREBALL_GRAVITY, ITEMS[PowerType.FIREBALL].damage, FIREBALL_SPEED, now)
	}

	public loopProjectile(other: Projectile, _now: number) {
		if (this.collidesWith(other) && !(other instanceof Bomb)) other.remove()
	}

	public loopPlayer(player: Player, now: number): void {
		super.loopPlayer(player, now)
		if (this.hasLeftPlayer && this.collidesWith(player)) {
			player.damage(this.damage, DamageCause.ITEM, now, {projectile: this})
			this.remove()
		}
	}
}