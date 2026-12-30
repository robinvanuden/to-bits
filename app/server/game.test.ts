import {afterEach, expect, it} from "vitest"
import {addPlayer, tick} from "./game"
import Bomb from "./entities/entity/Bomb"
import Player from "./entities/entity/Player"
import {getEntityRepository} from "./repository/EntityRepository"
import {getPlayerRepository} from "./repository/PlayerRepository"

const DELTA = 16

const join = () => addPlayer("player", "socket", 0) as Player

afterEach(() => {
	getPlayerRepository().list().forEach(getPlayerRepository().remove)
	getEntityRepository().list().forEach(getEntityRepository().remove)
})

it("reports a player that falls out of the world and respawns it after five seconds", () => {
	const player = join()
	player.y = 100_000

	expect(tick(1000, DELTA)).toEqual([{type: "playerAdd", player}])
	expect(player.isAlive()).toBe(false)

	expect(tick(6000, DELTA)).toEqual([])
	expect(tick(6001, DELTA)).toEqual([{type: "playerAdd", player}])
	expect(player.isAlive()).toBe(true)
})

it("removes a player that does not reconnect within ten seconds", () => {
	const player = join()
	player.disconnect(1000)

	expect(tick(10_999, DELTA)).toEqual([])
	expect(getPlayerRepository().list()).toContain(player)

	expect(tick(11_000, DELTA)).toEqual([{type: "playerRemove", player}])
	expect(getPlayerRepository().list()).not.toContain(player)
})

it("keeps a player that reconnects in time", () => {
	const player = join()
	player.disconnect(1000)

	expect(addPlayer("player", "new-socket", 10_999)).toBe(player)
	expect(tick(11_000, DELTA)).toEqual([])
})

it("explodes a bomb after two seconds and kills the player next to it", () => {
	const player = join()
	getEntityRepository().add(new Bomb(player, 0))
	const [bomb] = getEntityRepository().list() as Bomb[]

	expect(tick(2000, DELTA)).toEqual([])
	expect(bomb?.getExplosion()).toBeUndefined()

	expect(tick(2001, DELTA)).toEqual([{type: "playerAdd", player}])
	expect(bomb?.getExplosion()).toBeDefined()
	expect(player.isAlive()).toBe(false)
})

it("sets off a bomb that is within the explosion of another bomb", () => {
	const player = join()
	getEntityRepository().add(new Bomb(player, 0))
	getEntityRepository().add(new Bomb(player, 1500))
	const [, second] = getEntityRepository().list() as Bomb[]

	tick(2001, DELTA)

	expect(second?.getExplosion()).toBeDefined()
})
