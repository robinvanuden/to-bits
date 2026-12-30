import {createServer} from "http"
import express, {Express, Request, Response} from "express"
import cookieParser from "cookie-parser"
import {startSocketServer} from "./socket/PlayerSocket"
import ImageController from "./controller/ImageController"
import CharController from "./controller/CharController"
import TextureController from "./controller/TextureController"
import {generate_uuid, getNow} from "./game"
import {getPlayerRepository} from "./repository/PlayerRepository"
import {COOKIE_PLAYER_ID, VERSION} from "./constants"
import {serveClient} from "./pages"

const VERSION_CODE: number = getNow()
const PORT: number = Number.parseInt(process.env?.PORT ?? "80")

function setUuidCookie(res: Response, uuid: string) {
	return res.cookie(COOKIE_PLAYER_ID, uuid, {
		httpOnly: true,
		sameSite: "strict",
		maxAge: 60_000 * 12
	})
}

const start = async () => {
	const app: Express = express()
	const server = createServer(app)

	app.use(cookieParser())
	// Before the client, which has its own /favicon.ico
	app.use(ImageController())
	app.use(TextureController())
	app.use(CharController())

	const sendPage = await serveClient(app)

	app.get("/", async (req: Request, res: Response) => {
		let uuid: string = req.cookies[COOKIE_PLAYER_ID] || ""
		if (uuid.length === 0) {
			// No cookie yet
			uuid = generate_uuid()
			console.log("Generated uuid for new player_id", uuid)
			setTimeout(() => setUuidCookie(res, uuid).redirect("/"), 1000)
			return
		}
		if (uuid.length !== 36) {
			// Invalid cookie format
			await sendPage(res.status(401), "nope.html")
			return
		}
		const player = getPlayerRepository().getById(uuid)
		if (!player) {
			// Possible old cookie, generate new one
			uuid = generate_uuid()
		}
		if (player && player.isConnected()) {
			await sendPage(res.status(409), "nope.html")
			return
		}
		setUuidCookie(res, uuid)
		await sendPage(res, "main.html")
	})

	console.log("Starting ToBits: v" + VERSION)

	startSocketServer(server, VERSION_CODE)

	server.on("listening", () => console.log(`listening on http://localhost:${PORT}`))
	server.listen(PORT)
}

start()
