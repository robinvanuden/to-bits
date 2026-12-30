import {Response, Router} from "express"
import {v4} from "uuid"
import {COOKIE_PLAYER_ID} from "../constants"
import {SendPage} from "../pages"
import {getPlayerRepository} from "../repository/PlayerRepository"

const setUuidCookie = (res: Response, uuid: string) => res.cookie(COOKIE_PLAYER_ID, uuid, {
	httpOnly: true,
	sameSite: "strict",
	maxAge: 60_000 * 12
})

export default function (sendPage: SendPage) {
	const router = Router()

	router.get("/", async (req, res) => {
		let uuid: string = req.cookies[COOKIE_PLAYER_ID] || ""
		if (uuid.length === 0) {
			// No cookie yet
			uuid = v4()
			console.log("Generated uuid for new player_id", uuid)
			setTimeout(() => setUuidCookie(res, uuid).redirect("/"), 1000)
			return
		}
		if (uuid.length !== 36) {
			// Invalid cookie format
			await sendPage(res.status(401), "nope.html")
			return
		}
		// A player that is still connected gets the page too: when refreshing, the browser closes the old connection
		// after this. The socket refuses a second tab.
		if (!getPlayerRepository().getById(uuid)) {
			// Possible old cookie, generate new one
			uuid = v4()
		}
		setUuidCookie(res, uuid)
		await sendPage(res, "main.html")
	})

	return router
}
