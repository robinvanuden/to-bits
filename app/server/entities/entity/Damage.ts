import MapTile from "../../world/MapTile"
import Player from "./Player"
import Projectile from "../Projectile"
import DamageModel, {DamageCause} from "../../../shared/model/DamageModel"

export default interface Damage {
	value: number
	cause: DamageCause
	player: Player | undefined
	projectile: Projectile | undefined
	tile: MapTile | undefined
	timestamp: number
}

export interface DamageContext {
	player?: Player
	projectile?: Projectile
	tile?: MapTile
}

export const damageToModel = (damage: Damage | undefined): DamageModel | undefined => {
	if (!damage) {
		return undefined
	}
	return {
		val: damage.value,
		cau: damage.cause,
		ply: damage.player?.name || "",
		ent: damage.projectile?.toModel(),
		tle: damage.tile?.toModel(),
		tme: damage.timestamp,
	}
}