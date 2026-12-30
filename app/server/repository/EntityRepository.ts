import Projectile from "../entities/Projectile"

export default class EntityRepository {

	private entities: Projectile[] = []

	public list = () => this.entities

	public exclude = (entity: Projectile) => this.entities.filter(e => !e.equals(entity))

	public add = (entity: Projectile) => {
		this.entities.push(entity)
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