import {Server} from "socket.io"
import {addPlayer, GameEvent, getWorld, startGame, throwItem} from "../game"
import {Server as HttpServer} from "http"

import {COOKIE_PLAYER_ID, VERSION} from "../constants"
import Projectile from "../entities/Projectile"
import Bomb from "../entities/entity/Bomb"
import {getPlayerRepository} from "../repository/PlayerRepository"
import {getEntityRepository} from "../repository/EntityRepository"
import {Direction} from "../../shared/model/PlayerModel"
import {ClientToServerEvents, ServerToClientEvents} from "../../shared/events"
import Player from "../entities/entity/Player"

let code: number
let io: Server<ClientToServerEvents, ServerToClientEvents>

export const startSocketServer = (server: HttpServer, codeNum: number) => {
	code = codeNum
	io = new Server(server, {
		allowUpgrades: true,
		connectTimeout: 10_000,
		upgradeTimeout: 5_000
	})

	io.on("connection", client => {
		client.emit("build", code)
		client.emit("version", VERSION)

		const cookieRaw = client?.handshake?.headers?.cookie
		console.log(cookieRaw)
		if (!cookieRaw) {
			console.log("Error: Can't add player without cookie")
			client.emit("nope")
			client.disconnect()
			return
		}
		const uuid = cookieRaw?.split(";")?.find(c => c.trim().startsWith(COOKIE_PLAYER_ID))?.trim()?.replace(COOKIE_PLAYER_ID + "=", "")
		if (!uuid || uuid.length === 0) {
			console.log("Error: Can't add player without UUID")
			client.emit("nope")
			client.disconnect()
			return
		}
		console.log(uuid)
		const player = addPlayer(uuid, client.id, Date.now())
		if (!player) {
			console.log("Error: Can't add player")
			client.emit("nope")
			client.disconnect()
			return
		}

		broadcastPlayerAdd(player)

		const players = getPlayerRepository().list().map(p => p.toModel()) ?? []
		if (players.length > 0) {
			client.emit("players", players)
		}

		client.emit("textures", getWorld().tileSources())
		const solids = getWorld()?.solids()
		if (solids) client.emit("map_layer", solids.toModel())
		const semiSolids = getWorld()?.semiSolids()
		if (semiSolids) client.emit("map_layer", semiSolids.toModel())
		const teleports = getWorld()?.teleports()
		if (teleports) client.emit("map_layer", teleports.toModel())
		const decor = getWorld()?.decor()
		if (decor) client.emit("map_layer", decor.toModel())
		const danger = getWorld()?.danger()
		if (danger) client.emit("map_layer", danger.toModel())

		client.on("move.left", (bool: boolean) => onMovement(uuid, "move.left", bool))
		client.on("move.right", (bool: boolean) => onMovement(uuid, "move.right", bool))
		client.on("move.up", (bool: boolean) => onMovement(uuid, "move.up", bool))
		client.on("move.down", (bool: boolean) => onMovement(uuid, "move.down", bool))
		client.on("move.interact", (bool: boolean) => onMovement(uuid, "move.interact", bool))

		client.on("item.1", (bool: boolean) => onItemSelection(uuid, 0, bool))
		client.on("item.2", (bool: boolean) => onItemSelection(uuid, 1, bool))
		client.on("item.3", (bool: boolean) => onItemSelection(uuid, 2, bool))

		client.on("move.action", (bool: boolean) => {
			if (!bool) onAction(uuid)
		})

		client.on("disconnect", () => {
			console.log("User disconnected", uuid)
			const player = getPlayerRepository().getById(uuid)
			if (player) {
				player.disconnect(Date.now())
			}
		})

		startGame(emitTick)
	})
}

const broadcastPlayerAdd = (player: Player) => {
	io.emit("playerAdd", player.toModel())
}

const broadcastPlayerRemove = (player: Player) => {
	io.emit("playerRemove", player.id)
}

const onAction = (uuid: string) => throwItem(uuid, Date.now())

const onMovement = (uuid: string, direction: string, button_down: boolean) => {
	const player = getPlayerRepository().getById(uuid)
	if (!player || !player.isAlive()) {
		return
	}
	const move: Direction = {u: player.move.u, r: player.move.r, d: player.move.d, l: player.move.l}
	switch (direction) {
	case "move.left":
		move.l = button_down
		break
	case "move.right":
		move.r = button_down
		break
	case "move.up":
		move.u = button_down
		player.look.u = button_down
		break
	case "move.down":
		move.d = button_down
		player.look.d = button_down
		break
	case "move.interact":
		player.interact = button_down
		break
	}
	player.setMove(move)
}

const onItemSelection = (uuid: string, index: number, button_down: boolean) => {
	const player = getPlayerRepository().getById(uuid)
	if (!player || !player.isAlive() || !player.hasPowerUps() || !button_down) {
		return
	}
	player.itemIndex(index)
}

// TODO: Improve ugly fix
const toModel = (projectile: Projectile) => projectile instanceof Bomb ? projectile.toModel(projectile.getExplosion()) : projectile.toModel()

const emitTick = (events: GameEvent[]) => {
	for (const event of events) {
		switch (event.type) {
		case "playerAdd":
			broadcastPlayerAdd(event.player)
			break
		case "playerRemove":
			broadcastPlayerRemove(event.player)
			break
		}
	}

	// Emit players
	const players = getPlayerRepository().list().map(p => p.toUpdateModel()) ?? []
	if (players.length > 0) {
		io.emit("players_update", players)
	}

	const projectiles = getEntityRepository().list().map(toModel) ?? []
	io.emit("projectiles", projectiles)

	const items = getWorld().items()
	if (items) io.emit("map_layer", items.toModel())
}