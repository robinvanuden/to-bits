import {afterEach, describe, expect, it, vi} from "vitest"
import {getWorld} from "../game"
import WorldLoader from "./WorldLoader"

afterEach(() => {
	vi.restoreAllMocks()
	vi.unstubAllEnvs()
})

const spawnedItems = (environment: string | undefined) => {
	vi.stubEnv("NODE_ENV", environment)
	vi.spyOn(Math, "random").mockReturnValue(.5) // Not the 1 in 500 that spawns an item
	const world = new WorldLoader("world1")
	world.spawnPowerUp()
	return world.items()?.tiles().filter(t => t.hasPowerUp()).length
}

describe("WorldLoader", () => {
	it.each([undefined, "production"])("does not spawn an item every tick when NODE_ENV is %s", environment => {
		expect(spawnedItems(environment)).toBe(0)
	})

	it("spawns an item every tick in development", () => {
		expect(spawnedItems("development")).toBe(1)
	})

	it("plays on a world with spawns and items by default", () => {
		expect(getWorld().spawns()?.tiles().length).toBeGreaterThan(0)
		expect(getWorld().items()?.tiles().length).toBeGreaterThan(0)
	})
})
