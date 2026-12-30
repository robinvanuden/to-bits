import {getPlayerRepository} from "./repository/PlayerRepository"
import {v4, v5} from "uuid"
import WorldLoader, {useWorld} from "./world/WorldLoader"
import {getEntityRepository} from "./repository/EntityRepository"
import {PowerType} from "../shared/model/PowerUpModel"
import {TICK_SPEED} from "./constants"
import {DamageCause} from "../shared/model/DamageModel"
import Bomb from "./entities/entity/Bomb"
import Arrow from "./entities/projectile/Arrow"
import Boomerang from "./entities/projectile/Boomerang"
import Fireball from "./entities/projectile/Fireball"
import Player from "./entities/entity/Player"

// What happened during a tick that the clients need to know about
export interface GameEvent {
	type: "playerAdd" | "playerRemove"
	player: Player
}

let running = false
let updated = 0
let seed: string = v4()

const uuid_seed = () => seed

const generateSeed = () => {
	seed = v4()
	console.log("Seed generated: ", uuid_seed())
}

export const generate_uuid = () => v5(Date.now().toString(), uuid_seed())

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

const updateTerrain = (now: number, delta: number): GameEvent[] => {
	const events: GameEvent[] = []
	const dangers = getWorld().danger()?.tiles() || []
	const solids = getWorld().solids()?.tiles() || []
	const semi_solids = getWorld().semiSolids()?.tiles() || []
	const power_up_spawns = getWorld().items()?.tiles() || []
	const teleports = getWorld().teleports()?.tiles() || []
	getWorld().spawnPowerUp()

	for (const entity of getEntityRepository().list()) {
		// Projectile loop
		if (entity.isOverdue(now) || getWorld().isEntityInVoid(entity)) {
			getEntityRepository().remove(entity)
		} else {
			entity.loopGravity(delta, now)

			entity.loop(now)

			for (const entity2 of getEntityRepository().exclude(entity)) {
				if (entity instanceof Bomb && entity2 instanceof Bomb) {
					if (entity.isInOtherExplosion(entity2)) {
						entity.explode(now)
					}
				}
				if (entity.collidesWith(entity2)) {
					if (entity instanceof Bomb && !(entity2 instanceof Bomb)) {
						entity.explode(now)
						entity2.remove()
					} else if (entity instanceof Fireball) {
						if (!(entity2 instanceof Bomb)) {
							entity2.remove()
						}
					}
				}
			}

			const solid = solids.find(t => entity.collidesWith(t))
			const semi = semi_solids.find(t => entity.collidesWith(t))

			if (entity instanceof Bomb) {
				if (solid && entity.isWalkingOn(solid) && entity.vy > 0) {
					entity.y = solid.y - entity.height
					entity.vx = 0
					entity.vy = 0
				}
				if (semi && entity.isWalkingOn(semi) && entity.vy > 0) {
					entity.y = semi.y - entity.height
					entity.vx = 0
					entity.vy = 0
				}
			} else if (entity instanceof Arrow || entity instanceof Fireball) {
				if (solid && entity.collidesWith(solid)) {
					entity.remove()
				}
			} else if (entity instanceof Boomerang) {
				if (solid && entity.collidesWith(solid)) {
					entity.retrieve(now)
				}
			}
		}
	}

	for (const player of getPlayerRepository().alive()) {
		// Player loop
		if (getWorld().isPlayerInVoid(player)) {
			player.damage(100, DamageCause.FALL, now)
		} else {
			if (player.move.l && !player.look.l) {
				player.look.l = true
				player.look.r = false
			} else if (player.move.l) {
				player.x -= player.speedWalking
				if (solids.find(t => player.collidesWith(t))) player.x += player.speedWalking
			}
			if (player.move.r && !player.look.r) {
				player.look.r = true
				player.look.l = false
			} else if (player.move.r) {
				player.x += player.speedWalking
				if (solids.find(t => player.collidesWith(t))) player.x -= player.speedWalking
			}
			if (player.move.u && player.canJump() && !solids.find(t => player.collidesWith(t))) {
				player.vy -= player.speedJumping
				player.grounded = false
			}

			player.vy += player.gravity * delta
			// Math round to fix ending up with decimal pixel positions
			player.x += player.vx
			player.y += player.vy


			const solid = solids.find(t => player.collidesWith(t))
			if (solid && player.vy > 0 && player.isWalkingOn(solid)) {
				player.damageFall(player.vy, now)
				player.y = solid.y - player.height
				player.vy = 0
				player.grounded = true
			} else if (solid && player.vy > 0) {
				player.damageFall(player.vy, now)
				player.y = solid.y - player.height
				player.vy = 0
				player.grounded = true
			} else if (solid && player.vy <= 0) {
				player.y = solid.y + solid.height
				player.vy = 0
				player.grounded = false
			}

			if (player.move.d && semi_solids.find(t => player.isWalkingOn(t))) {
				player.vy += player.gravity * delta
			}

			const semi_solid = semi_solids.find(t => player.isWalkingOn(t))
			if (!player.move.d && semi_solid && player.vy > 0) {
				player.damageFall(player.vy, now)
				// If y-velocity is higher than 0 (falling)
				player.y = semi_solid.y - player.height
				player.vy = 0
				player.grounded = true
			}

			for (const other of getPlayerRepository().othersAlive(player)) {
				player.hits(other, now)
			}

			for (const entity of getEntityRepository().list()) {
				entity.loopPlayer(player, now)
			}

			for (const power_tile of power_up_spawns) {
				if (player.isTouching(power_tile) && player.addPowerUp(power_tile.power_up)) {
					power_tile.power_up = undefined
				}
			}
			const danger = dangers.find(t => player.collidesWith(t))
			if (danger) {
				player.damage(danger.damage, DamageCause.BLOCK, now, {tile: danger})
			}
			const teleport = teleports.find(t => player.collidesWith(t))
			if (teleport && player.interact) {
				const random = getWorld().pickRandomTeleport()
				if (random) {
					player.interact = false
					player.teleport(random)
				}
			}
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

export const tick = (now: number, delta: number): GameEvent[] => [
	...updateTerrain(now, delta),
	...checkRespawnPlayers(now),
	...checkDisconnectedPlayers(now)
]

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
		generateSeed()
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
	generateSeed()
}
export const throwItem = (uuid: string, now: number) => {
	const player = getPlayerRepository().getById(uuid)
	if (!player || !player.isAlive()) {
		return
	}
	const powerUp = player.getSelectedPowerUp()
	if (!powerUp) {
		player.doSwing(now)
		return
	}
	switch (powerUp.type) {
	case PowerType.ARROW:
		player.usePowerUp(powerUp)
		getEntityRepository().shootArrow(player, now)
		break
	case PowerType.BOMB:
		player.usePowerUp(powerUp)
		getEntityRepository().placeBomb(player, now)
		break
	case PowerType.BOOMERANG:
		player.usePowerUp(powerUp)
		getEntityRepository().throwBoomerang(player, now)
		break
	case PowerType.FIREBALL:
		player.usePowerUp(powerUp)
		getEntityRepository().throwFireball(player, now)
		break
	case PowerType.SWORD:
		player.doSwing(now)
		break
	}
}