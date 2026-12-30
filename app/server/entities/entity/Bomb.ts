import Projectile from "../Projectile"
import Player from "./Player"
import MapTile from "../../world/MapTile"
import {GRAVITY} from "../../constants"
import {ExplosionModel} from "../../../shared/model/ProjectileModel"
import Entity from "../Entity"
import Explosion from "./Explosion"
import {DamageCause} from "../../../shared/model/DamageModel"
import {ITEMS} from "../../../shared/items"
import {PowerType} from "../../../shared/model/PowerUpModel"

export const BOMB_EXPLOSION_SIZE = 48
export const BOMB_GRAVITY = GRAVITY

export default class Bomb extends Projectile {

	readonly type = "BOMB"

	public timeExploded: number = 0
	private explosion: Entity | undefined = undefined

	constructor(player: Player, now: number) {
		super(player, 11, 12, BOMB_GRAVITY, ITEMS[PowerType.BOMB].damage, now)

		this.timeExploded = 2000
		this.timeRemove = 2500
		this.vx = this.vy = 0
		this.explosion = undefined
	}

	public isExplosionHit = (p: Player): boolean => this.explosion?.collidesWith(p) || false

	public isInOtherExplosion = (other: Bomb): boolean => other.explosion?.collidesWith(this) || false

	public explode = (now: number) => {
		if (this.explosion) {
			return
		}
		this.explosion = new Explosion(
			this.x - Math.round((BOMB_EXPLOSION_SIZE - this.width) * .5),
			this.y - Math.round((BOMB_EXPLOSION_SIZE - this.height)),
			BOMB_EXPLOSION_SIZE,
			BOMB_EXPLOSION_SIZE
		)
		this.vx = this.vy = this.gravity = 0
		const new_start = Math.round(now - this.timeSpawned)
		this.timeExploded = new_start
		this.timeRemove = new_start + 500
	}

	public loop = (now: number): void => {
		if (this.hasLifetime(this.timeExploded, now)) {
			this.explode(now)
		}
	}

	public loopPlayer = (player: Player, now: number): void => {
		if (this.explosion && this.isExplosionHit(player)) {
			player.damage(this.damage, DamageCause.ITEM, now, {projectile: this})
		} else if (!this.isOwner(player) && this.collidesWith(player)) {
			player.damage(this.damage, DamageCause.ITEM, now, {projectile: this})
			this.explode(now)
		}
	}

	public loopProjectile(other: Projectile, now: number) {
		if (other instanceof Bomb) {
			if (this.isInOtherExplosion(other)) this.explode(now)
		} else if (this.collidesWith(other)) {
			this.explode(now)
			other.remove()
		}
	}

	public loopTerrain(solid: MapTile | undefined, semi_solid: MapTile | undefined, _now: number) {
		if (solid) this.landOn(solid)
		if (semi_solid) this.landOn(semi_solid)
	}

	private landOn(tile: MapTile) {
		if (this.isWalkingOn(tile) && this.vy > 0) {
			this.y = tile.y - this.height
			this.vx = 0
			this.vy = 0
		}
	}

	public getExplosion(): ExplosionModel | undefined {
		return this.explosion && {
			x: this.explosion.x,
			y: this.explosion.y,
			w: this.explosion.width,
			h: this.explosion.height
		}
	}
}

