export default class Images {

	images: Record<string, HTMLImageElement> = {}
	host: URL

	constructor(host: URL) {
		this.host = host
	}

	addImage = async (file_path: string) => {
		return new Promise<boolean>(resolve => {
			const image = new Image()
			image.src = file_path
			image.onload = () => {
				this.images[file_path] = image
				resolve(true)
			}
			image.onerror = () => resolve(false)
		})
	}

	addPlayer = (id: string, left: boolean) => this.addImage(`/i/p/${left ? "l" : "r"}/${id}.png`)

	loadAllPlayer = async (uid: string) => {
		await this.addPlayer(uid, true)
		await this.addPlayer(uid, false)
	}

	// TODO: Generate text on the client side

	loadImage = (file_path: string): HTMLImageElement => {
		const loaded = this.images[file_path]
		if (loaded) {
			return loaded
		}
		const image = new Image()
		image.src = file_path
		this.images[file_path] = image
		return image
	}

	loadPlayer = (id: string, left: boolean) => this.loadImage(`/i/p/${left ? "l" : "r"}/${id}.png`)
}