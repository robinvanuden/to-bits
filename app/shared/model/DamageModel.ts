import ProjectileModel from "./ProjectileModel"
import TileModel from "./TileModel"

export enum DamageCause {NONE, FALL, PLAYER, ITEM, BLOCK}

export default interface DamageModel {
	val: number
	cau: DamageCause
	ply: string // name of the player that caused it
	ent: ProjectileModel | undefined
	tle: TileModel | undefined
	tme: number
}
