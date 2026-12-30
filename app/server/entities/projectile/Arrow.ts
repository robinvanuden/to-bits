import ItemProjectile from "../ItemProjectile"
import Player from "../entity/Player"
import {GRAVITY} from "../../constants"
import {DamageCause} from "../../../shared/model/DamageModel"
import {ITEMS} from "../../../shared/items"
import {PowerType} from "../../../shared/model/PowerUpModel"

export const ARROW_WIDTH = 14
export const ARROW_HEIGHT = 5
export const ARROW_SPEED = 4
export const ARROW_GRAVITY = GRAVITY * .2

export default class Arrow extends ItemProjectile {

	readonly type = "ARROW"

	constructor(player: Player, now: number) {
		super(player, ARROW_WIDTH, ARROW_HEIGHT, ARROW_GRAVITY, ITEMS[PowerType.ARROW].damage, ARROW_SPEED, now)
	}

	public loopPlayer(player: Player, now: number): void {
		super.loopPlayer(player, now)
		if (!this.hasLeftPlayer) {
			return
		}
		if (this.collidesWith(player)) {
			player.damage(this.damage, DamageCause.ITEM, now, {projectile: this})
			this.remove()
			return
		}
	}

}