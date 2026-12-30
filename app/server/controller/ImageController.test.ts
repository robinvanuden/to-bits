import {describe, expect, it} from "vitest"
import {generateCharacter} from "./ImageController"

const render = async (color: string) => (await generateCharacter(color, 1, 0)).raw().toBuffer()

describe("generateCharacter", () => {
	it("tints the character with the color of the player", async () => {
		const red = await render("hsl(0, 74%, 58%)")
		const green = await render("hsl(120, 74%, 58%)")
		expect(red.equals(green)).toBe(false)
	})

	it("renders the same image for the same color", async () => {
		const first = await render("hsl(0, 74%, 58%)")
		const second = await render("hsl(0, 74%, 58%)")
		expect(first.equals(second)).toBe(true)
	})
})
