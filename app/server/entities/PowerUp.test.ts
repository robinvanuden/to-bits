import {afterEach, expect, it, vi} from "vitest"
import PowerUp from "./PowerUp"
import {PowerType} from "../../shared/model/PowerUpModel"

afterEach(() => {
	vi.restoreAllMocks()
})

it("makes every item equally likely", () => {
	const amounts: Record<string, number> = {}
	for (let i = 0; i < 600; i++) {
		vi.spyOn(Math, "random").mockReturnValue(i / 600)
		const name = PowerType[PowerUp.random().type] ?? "unknown"
		amounts[name] = (amounts[name] ?? 0) + 1
	}
	expect(amounts).toEqual({ARROW: 100, BOOMERANG: 100, BOMB: 100, FIREBALL: 100, SWORD: 100, HEALTH: 100})
})
