import {createServer} from "http"
import express, {Express} from "express"
import cookieParser from "cookie-parser"
import {startSocketServer} from "./socket/PlayerSocket"
import ImageController from "./controller/ImageController"
import CharController from "./controller/CharController"
import PageController from "./controller/PageController"
import TextureController from "./controller/TextureController"
import {VERSION} from "./constants"
import {serveClient} from "./pages"

const VERSION_CODE: number = Date.now()
const PORT: number = Number.parseInt(process.env?.PORT ?? "80")

const start = async () => {
	const app: Express = express()
	const server = createServer(app)

	app.use(cookieParser())
	// Before the client, which has its own /favicon.ico
	app.use(ImageController())
	app.use(TextureController())
	app.use(CharController())
	app.use(PageController(await serveClient(app)))

	console.log("Starting ToBits: v" + VERSION)

	startSocketServer(server, VERSION_CODE)

	server.on("listening", () => console.log(`listening on http://localhost:${PORT}`))
	server.listen(PORT)
}

start()
