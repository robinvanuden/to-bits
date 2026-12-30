import {createServer} from "http"
import {AddressInfo} from "net"
import cookieParser from "cookie-parser"
import express from "express"
import {v4} from "uuid"
import {afterAll, beforeAll, expect, it} from "vitest"
import PageController from "./PageController"
import {COOKIE_PLAYER_ID} from "../constants"
import {addPlayer} from "../game"

const app = express()
app.use(cookieParser())
app.use(PageController(async (res, page) => void res.send(page)))
const server = createServer(app)

beforeAll(() => new Promise<void>(resolve => server.listen(0, resolve)))
afterAll(() => void server.close())

const visit = async (id: string) => {
	const {port} = server.address() as AddressInfo
	const response = await fetch(`http://localhost:${port}/`, {headers: {cookie: `${COOKIE_PLAYER_ID}=${id}`}})
	return {status: response.status, page: await response.text(), cookie: response.headers.get("set-cookie")}
}

it("shows the game again when a player refreshes the page", async () => {
	// The browser only closes the old connection after it got the new page
	const id = v4()
	addPlayer(id, "socket", 0)

	const {status, page, cookie} = await visit(id)

	expect({status, page}).toEqual({status: 200, page: "main.html"})
	expect(cookie).toContain(id)
})

it("refuses an invalid cookie", async () => {
	expect(await visit("invalid")).toMatchObject({status: 401, page: "nope.html"})
})
