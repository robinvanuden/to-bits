import Player from "./entity/Player"
import MapTile from "../world/MapTile"
import ProjectileModel, {ExplosionModel, ProjectileType} from "../../shared/model/ProjectileModel"
import Entity from "./Entity"

export default abstract class Projectile extends Entity {

	public abstract readonly type: ProjectileType

	protected readonly player: Player

	public vx: number = 0 // x velocity
	public vy: number = 0 // y velocity

	public damage: number
	public gravity: number = 0
	public timeRemove: number = 20000

	public readonly timeSpawned: number = 0

	protected constructor(
		player: Player,
		width: number,
		height: number,
		gravity: number,
		damage: number,
		now: number
	) {
		super(player.x + player.width * .5, player.y, width, height)
		this.player = player
		this.damage = damage
		this.gravity = gravity
		this.timeSpawned = now
	}

	public isWalkingOn = (tile: MapTile): boolean =>
		this.isWithinX(tile) &&
		tile.y < this.y + this.height &&
		tile.y + 1 > this.y

	protected isOwner = (p: Player) => this.player.equals(p)

	protected hasLifetime = (milliseconds: number, now: number) => this.timeSpawned + milliseconds < now

	public loop(_now: number): void {
	}

	public abstract loopPlayer(player: Player, now: number): void

	// Called for every other projectile in the world, also when they don't touch
	public loopProjectile(_other: Projectile, _now: number): void {
	}

	// Called with the tiles it touches
	public loopTerrain(_solid: MapTile | undefined, _semi_solid: MapTile | undefined, _now: number): void {
	}

	public loopGravity(delta: number, _now: number) {
		this.vy += this.gravity * delta
		this.x += this.vx
		this.y += this.vy
	}

	public remove = () => {
		this.timeRemove = -1000
	}

	public isOverdue = (now: number) => this.hasLifetime(this.timeRemove, now)

	public getExplosion(): ExplosionModel | undefined {
		return undefined
	}

	public toModel = (): ProjectileModel => ({
		id: this.id,
		p: this.player.id,
		s: this.timeSpawned,
		t: this.type,
		x: Math.round(this.x),
		y: Math.round(this.y),
		w: this.width,
		h: this.height,
		vx: this.vx,
		vy: this.vy,
		e: this.getExplosion()
	})
}

