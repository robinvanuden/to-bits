import {getPlayerRepository} from "./repository/PlayerRepository"
import WorldLoader, {useWorld} from "./world/WorldLoader"
import {getEntityRepository} from "./repository/EntityRepository"
import {ITEMS} from "../shared/items"
import {TICK_SPEED} from "./constants"
import {DamageCause} from "../shared/model/DamageModel"
import {PROJECTILES} from "./entities/projectiles"
import Entity from "./entities/Entity"
import Player from "./entities/entity/Player"
import LayerLoader from "./world/LayerLoader"
import MapTile from "./world/MapTile"

// What happened during a tick that the clients need to know about
export interface GameEvent {
	type: "playerAdd" | "playerRemove"
	player: Player
}

let running = false
let updated = 0

export const getWorld = (): WorldLoader => useWorld()

export const addPlayer = (uuid: string, socket_id: string, now: number): Player | null => {
	const continue_player = getPlayerRepository().getConnected(uuid, now)
	if (continue_player) {
		// Reconnect
		console.log("User reconnected", socket_id, uuid)
		continue_player.reconnect(socket_id)
		return continue_player
	}
	const player = getPlayerRepository().getById(uuid)
	if (!player) {
		// New player_id
		const SPAWN_TILE = getWorld().pickRandomSpawnPoint()
		if (!SPAWN_TILE) {
			return null
		}
		console.log("User connected", uuid)
		return getPlayerRepository().create(SPAWN_TILE, uuid, socket_id)
	}
	return null
}

// A world doesn't need to have every layer
const tilesOf = (layer: LayerLoader | undefined): MapTile[] => layer?.tiles() ?? []

const findTouching = (entity: Entity, tiles: MapTile[]) => tiles.find(t => entity.collidesWith(t))

const updateProjectiles = (now: number, delta: number) => {
	const solids = tilesOf(getWorld().solids())
	const semi_solids = tilesOf(getWorld().semiSolids())

	for (const projectile of getEntityRepository().list()) {
		if (projectile.isOverdue(now) || getWorld().isEntityInVoid(projectile)) {
			getEntityRepository().remove(projectile)
			continue
		}
		projectile.loopGravity(delta, now)
		projectile.loop(now)
		for (const other of getEntityRepository().exclude(projectile)) {
			projectile.loopProjectile(other, now)
		}
		projectile.loopTerrain(findTouching(projectile, solids), findTouching(projectile, semi_solids), now)
	}
}

const walk = (player: Player) => {
	const solids = tilesOf(getWorld().solids())

	// Turning around takes one tick, after that the player starts walking
	if (player.move.l && !player.look.l) {
		player.look.l = true
		player.look.r = false
	} else if (player.move.l) {
		player.x -= player.speedWalking
		if (findTouching(player, solids)) player.x += player.speedWalking
	}
	if (player.move.r && !player.look.r) {
		player.look.r = true
		player.look.l = false
	} else if (player.move.r) {
		player.x += player.speedWalking
		if (findTouching(player, solids)) player.x -= player.speedWalking
	}
}

const land = (player: Player, tile: MapTile, now: number) => {
	player.damageFall(player.vy, now)
	player.y = tile.y - player.height
	player.vy = 0
	player.grounded = true
}

const jumpAndFall = (player: Player, now: number, delta: number) => {
	const solids = tilesOf(getWorld().solids())

	if (player.move.u && player.canJump() && !findTouching(player, solids)) {
		player.vy -= player.speedJumping
		player.grounded = false
	}
	player.vy += player.gravity * delta
	player.x += player.vx
	player.y += player.vy

	const solid = findTouching(player, solids)
	if (solid && player.vy > 0) {
		land(player, solid, now)
	} else if (solid) {
		// Hit its head
		player.y = solid.y + solid.height
		player.vy = 0
		player.grounded = false
	}

	const semi_solid = tilesOf(getWorld().semiSolids()).find(t => player.isWalkingOn(t))
	if (semi_solid && player.move.d) {
		// Drops through it
		player.vy += player.gravity * delta
	} else if (semi_solid && player.vy > 0) {
		land(player, semi_solid, now)
	}
}

const fight = (player: Player, now: number) => {
	for (const other of getPlayerRepository().othersAlive(player)) {
		player.hits(other, now)
	}
	for (const projectile of getEntityRepository().list()) {
		projectile.loopPlayer(player, now)
	}
}

const touchTiles = (player: Player, now: number) => {
	for (const tile of tilesOf(getWorld().items())) {
		if (player.isTouching(tile) && player.addPowerUp(tile.power_up)) {
			tile.power_up = undefined
		}
	}
	const danger = findTouching(player, tilesOf(getWorld().danger()))
	if (danger) {
		player.damage(danger.damage, DamageCause.BLOCK, now, {tile: danger})
	}
	if (player.interact && findTouching(player, tilesOf(getWorld().teleports()))) {
		const destination = getWorld().pickRandomTeleport()
		if (destination) {
			player.interact = false
			player.teleport(destination)
		}
	}
}

const updatePlayers = (now: number, delta: number): GameEvent[] => {
	const events: GameEvent[] = []
	for (const player of getPlayerRepository().alive()) {
		if (getWorld().isPlayerInVoid(player)) {
			player.damage(100, DamageCause.FALL, now)
		} else {
			walk(player)
			jumpAndFall(player, now, delta)
			fight(player, now)
			touchTiles(player, now)
		}
		if (!player.isAlive()) {
			events.push({type: "playerAdd", player})
		}
	}
	return events
}

const checkDisconnectedPlayers = (now: number): GameEvent[] => {
	const events: GameEvent[] = []
	for (const player of getPlayerRepository().disconnected(now)) {
		console.log("Remove player:", player.id)
		getPlayerRepository().remove(player)
		events.push({type: "playerRemove", player})
	}
	return events
}

const checkRespawnPlayers = (now: number): GameEvent[] => {
	const events: GameEvent[] = []
	for (const player of getPlayerRepository().respawns(now)) {
		console.log("Respawn player:", player.id)
		const spawn = getWorld().pickRandomSpawnPoint()
		if (spawn) {
			player.respawn(spawn)
			events.push({type: "playerAdd", player})
		}
	}
	return events
}

export const tick = (now: number, delta: number): GameEvent[] => {
	getWorld().spawnPowerUp()
	updateProjectiles(now, delta)
	return [
		...updatePlayers(now, delta),
		...checkRespawnPlayers(now),
		...checkDisconnectedPlayers(now)
	]
}

type TickListener = (events: GameEvent[]) => void

const loop = (onTick: TickListener) => {
	const now = Date.now()
	onTick(tick(now, now - updated))
	updated = now
	if (!getPlayerRepository().filled()) stopGame()
	if (running) setTimeout(() => loop(onTick), TICK_SPEED)
}

export const startGame = (onTick: TickListener) => {
	if (!running) {
		running = true
		console.log("Started game loop")
		updated = Date.now()
		loop(onTick)
	}
}

const stopGame = () => {
	console.log("Stopped game loop")
	running = false
	getWorld().clearPowerUps()
}

export const throwItem = (uuid: string, now: number) => {
	const player = getPlayerRepository().getById(uuid)
	if (!player || !player.isAlive()) {
		return
	}
	const power_up = player.getSelectedPowerUp()
	const projectile = power_up && ITEMS[power_up.type].projectile
	if (!projectile) {
		player.doSwing(now)
		return
	}
	player.usePowerUp(power_up)
	getEntityRepository().add(new PROJECTILES[projectile](player, now))
}
