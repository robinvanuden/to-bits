import Projectile from "../entities/Projectile"
import Player from "../entities/entity/Player"
import Boomerang from "../entities/projectile/Boomerang"
import Fireball from "../entities/projectile/Fireball"
import Bomb from "../entities/entity/Bomb"
import Arrow from "../entities/projectile/Arrow"

export default class EntityRepository {

	private entities: Projectile[] = []

	public list = () => this.entities

	public exclude = (entity: Projectile) => this.entities.filter(e => !e.equals(entity))

	public shootArrow = (player: Player, now: number) => {
		this.entities.push(new Arrow(player, now))
	}

	public throwBoomerang = (player: Player, now: number) => {
		this.entities.push(new Boomerang(player, now))
	}

	public throwFireball = (player: Player, now: number) => {
		this.entities.push(new Fireball(player, now))
	}

	public placeBomb = (player: Player, now: number) => {
		this.entities.push(new Bomb(player, now))
	}

	public remove = (entity: Projectile) => {
		this.entities = this.entities.filter(e => !entity.equals(e))
	}
}

let repository: EntityRepository | undefined

export const getEntityRepository = () => {
	if (repository) return repository
	repository = new EntityRepository()
	return repository
}