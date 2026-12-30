import Player from "./entity/Player"
import Projectile from "./Projectile"
import Bomb from "./entity/Bomb"
import Arrow from "./projectile/Arrow"
import Boomerang from "./projectile/Boomerang"
import Fireball from "./projectile/Fireball"
import {ProjectileType} from "../../shared/model/ProjectileModel"

export const PROJECTILES: Record<ProjectileType, new (player: Player, now: number) => Projectile> = {
	ARROW: Arrow,
	BOMB: Bomb,
	BOOMERANG: Boomerang,
	FIREBALL: Fireball
}
