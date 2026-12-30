import express, {Express, Response} from "express"
import {readFile} from "fs/promises"
import path from "path"

export type SendPage = (res: Response, page: "main.html" | "nope.html") => Promise<void>

const SOURCE = path.resolve(__dirname, "../client")
const BUILD = path.resolve(__dirname, "../dist")

// Vite compiles the client on request and reloads the browser on changes
const serveSource = async (app: Express): Promise<SendPage> => {
	const {createServer} = await import("vite")
	const vite = await createServer({root: SOURCE, appType: "custom", server: {middlewareMode: true}})
	app.use(vite.middlewares)
	return async (res, page) => {
		const html = await readFile(path.join(SOURCE, page), "utf-8")
		res.type("html").send(await vite.transformIndexHtml(`/${page}`, html))
	}
}

// The files made by "npm run build"
const serveBuild = async (app: Express): Promise<SendPage> => {
	app.use(express.static(BUILD))
	return async (res, page) => res.sendFile(path.join(BUILD, page))
}

export const serveClient = (app: Express): Promise<SendPage> =>
	process.env.NODE_ENV === "development" ? serveSource(app) : serveBuild(app)
