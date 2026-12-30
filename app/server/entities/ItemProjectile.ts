import Projectile from "./Projectile"
import Player from "./entity/Player"
import MapTile from "../world/MapTile"

export default abstract class ItemProjectile extends Projectile {

	private readonly _speed: number
	private _hasLeftPlayer = false

	get hasLeftPlayer(): boolean {
		return this._hasLeftPlayer
	}

	get speed(): number {
		return this._speed
	}

	protected constructor(
		player: Player,
		width: number,
		height: number,
		gravity: number,
		damage: number,
		speed: number,
		now: number
	) {
		super(player, width, height, gravity, damage, now)
		const radians = (player.look.r ? 0 : 180 * Math.PI) / 180

		this._speed = speed
		this.vx = speed * Math.cos(radians)
		this.vy = speed * Math.sin(radians)
	}

	loopPlayer(_player: Player, _now: number) {
		if (!this._hasLeftPlayer && !this.collidesWith(this.player)) {
			this._hasLeftPlayer = true
		}
	}

	loopTerrain(solid: MapTile | undefined, _semi_solid: MapTile | undefined, _now: number) {
		if (solid) this.remove()
	}
}