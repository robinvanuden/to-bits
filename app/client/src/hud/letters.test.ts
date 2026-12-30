import {expect, it, vi} from "vitest"

vi.stubGlobal("Image", class {
})

it.each([
	["a", 0],
	["z", 25],
	["1", 26],
	["9", 34],
	["0", 35],
	["-", 36],
	["!", 39]
])("draws %s from row %i of letters.png", async (character, row) => {
	const {default: Letters} = await import("./letters")

	const [letter] = new Letters(character).meta

	expect(letter?.sy).toBe(row * 7)
})
