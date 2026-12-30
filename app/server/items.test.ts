import {existsSync} from "fs"
import path from "path"
import {afterEach, describe, expect, it} from "vitest"
import {addPlayer, throwItem} from "./game"
import Player from "./entities/entity/Player"
import PowerUp from "./entities/PowerUp"
import {getEntityRepository} from "./repository/EntityRepository"
import {getPlayerRepository} from "./repository/PlayerRepository"
import {ITEMS} from "../shared/items"
import {PowerType} from "../shared/model/PowerUpModel"

const NOW = 1000

const items = Object.entries(ITEMS).map(([type, item]) => ({type: Number(type) as PowerType, name: PowerType[Number(type)], ...item}))

const join = (id: string) => addPlayer(id, id, 0) as Player

afterEach(() => {
	getPlayerRepository().list().forEach(getPlayerRepository().remove)
	getEntityRepository().list().forEach(getEntityRepository().remove)
})

describe("items", () => {
	it.each(items.filter(i => !i.heal))("$name has an image for the inventory and the hand", ({icon, held}) => {
		expect(existsSync(path.join(__dirname, "../client/public", icon ?? "missing"))).toBe(true)
		expect(held).toBeDefined()
	})

	it.each(items.filter(i => i.projectile))("$name launches its projectile until it's used up", ({type, projectile, damage, uses}) => {
		const player = join("player")
		player.addPowerUp(new PowerUp(type))

		// One more than it has, the last one swings
		for (let i = 0; i <= uses; i++) throwItem("player", NOW)

		const launched = getEntityRepository().list().map(e => ({type: e.type, damage: e.damage}))
		expect(launched).toEqual(Array(uses).fill({type: projectile, damage}))
		expect(player.hasPowerUps()).toBe(false)
	})

	it("damages another player with the sword, which is gone after that", () => {
		const [player, other] = [join("player"), join("other")]
		other.x = player.x + player.width
		other.y = player.y
		player.addPowerUp(new PowerUp(PowerType.SWORD))

		throwItem("player", NOW)
		player.hits(other, NOW)

		expect(other.toModel().hp).toBe(100 - ITEMS[PowerType.SWORD].damage)
		expect(player.hasPowerUps()).toBe(false)
	})

	it("heals right away instead of being carried", () => {
		const player = join("player")
		player.damage(60, 0, NOW)

		expect(player.addPowerUp(new PowerUp(PowerType.HEALTH))).toBe(true)

		expect(player.toModel().hp).toBe(40 + 25)
		expect(player.hasPowerUps()).toBe(false)
	})
})
