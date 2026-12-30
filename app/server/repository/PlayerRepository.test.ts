import {describe, expect, it} from "vitest"
import PlayerRepository from "./PlayerRepository"
import MapTile from "../world/MapTile"

const SPAWN = {x: 0, y: 0} as MapTile

const createPlayers = (amount: number) => {
	const repository = new PlayerRepository()
	for (let i = 0; i < amount; i++) repository.create(SPAWN, `player-${i}`, `socket-${i}`)
	return repository.list()
}

describe("PlayerRepository", () => {
	it("gives every player a unique mask while there are masks left", () => {
		const masks = createPlayers(8).map(p => p.mask)
		expect([...masks].sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
	})

	it("keeps accepting players when all masks and colors are taken", () => {
		const players = createPlayers(50)
		expect(players).toHaveLength(50)
		for (const player of players) {
			expect(player.mask).toBeGreaterThanOrEqual(1)
			expect(player.mask).toBeLessThanOrEqual(8)
			expect(player.color).toMatch(/^hsl\(/)
		}
	})
})
