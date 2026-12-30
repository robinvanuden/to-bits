import PlayerModel, {PlayerUpdateModel} from "./model/PlayerModel"
import ProjectileModel from "./model/ProjectileModel"
import {TileLayerModel} from "./model/TileModel"

export interface ServerToClientEvents {
	build: (code: number) => void // changes when the server restarts
	version: (version: string) => void
	nope: () => void
	textures: (urls: string[]) => void
	map_layer: (layer: TileLayerModel) => void
	players: (players: PlayerModel[]) => void
	players_update: (players: PlayerUpdateModel[]) => void
	playerAdd: (player: PlayerModel) => void
	playerRemove: (uid: string) => void
	projectiles: (projectiles: ProjectileModel[]) => void
}

type ButtonEvent = (pressed: boolean) => void

export interface ClientToServerEvents {
	"move.left": ButtonEvent
	"move.right": ButtonEvent
	"move.up": ButtonEvent
	"move.down": ButtonEvent
	"move.interact": ButtonEvent
	"move.action": ButtonEvent
	"item.1": ButtonEvent
	"item.2": ButtonEvent
	"item.3": ButtonEvent
}
