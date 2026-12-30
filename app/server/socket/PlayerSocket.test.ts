import {createServer} from "http"
import {AddressInfo} from "net"
import {afterEach, expect, it, vi} from "vitest"
import {io, Socket} from "socket.io-client"
import {startSocketServer} from "./PlayerSocket"
import {COOKIE_PLAYER_ID} from "../constants"
import {ClientToServerEvents, ServerToClientEvents} from "../../shared/events"
import {getPlayerRepository} from "../repository/PlayerRepository"

const server = createServer()
const clients: Socket<ServerToClientEvents, ClientToServerEvents>[] = []

afterEach(() => {
	vi.restoreAllMocks()
	clients.forEach(c => c.disconnect())
	server.close()
})

const join = (id: string) => {
	const {port} = server.address() as AddressInfo
	const client: Socket<ServerToClientEvents, ClientToServerEvents> = io(`http://localhost:${port}`, {
		transports: ["websocket"],
		forceNew: true,
		reconnection: false,
		extraHeaders: {cookie: `${COOKIE_PLAYER_ID}=${id}`}
	})
	clients.push(client)
	return client
}

it("tells the other players which player left", async () => {
	startSocketServer(server, 1)
	await new Promise<void>(resolve => server.listen(0, resolve))

	const added: string[] = []
	const removed: string[] = []
	const watcher = join("watcher")
	watcher.on("playerAdd", player => added.push(player.uid))
	watcher.on("playerRemove", uid => removed.push(uid))
	await vi.waitFor(() => expect(added).toContain("watcher"))

	const leaver = join("leaver")
	await vi.waitFor(() => expect(added).toContain("leaver"))
	leaver.disconnect()
	await vi.waitFor(() => expect(getPlayerRepository().getById("leaver")?.isConnected()).toBe(false))

	// Skip the time a player has to reconnect
	const now = Date.now
	vi.spyOn(Date, "now").mockImplementation(() => now() + 11_000)

	// The clients know a player by the uid of "playerAdd"
	await vi.waitFor(() => expect(removed).toEqual(["leaver"]))
})
