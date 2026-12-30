import {afterEach, describe, expect, it, vi} from "vitest"
import Player from "./Player"
import PowerUp from "../PowerUp"
import MapTile from "../../world/MapTile"

afterEach(() => {
	vi.restoreAllMocks()
})

describe("Player item selection", () => {
	it.each([0, 1, 2])("keeps the item usable after selecting slot %i", index => {
		vi.spyOn(Math, "random").mockReturnValue(0) // Always an arrow
		const player = new Player("id", "socket", "name", "hsl(0, 74%, 58%)", 1, {x: 0, y: 0} as MapTile)
		const item = PowerUp.random()
		player.addPowerUp(item)

		player.itemIndex(index)

		expect(player.getSelectedPowerUp()).toBe(item)
	})
})
