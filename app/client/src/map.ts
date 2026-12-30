import Images from "./images"
import Data from "./data"
import Canvas from "./canvas"
import {ITEMS} from "../../shared/items"
import {PROJECTILE_FRAMES} from "./projectiles"

export default class Map {

	cx = 0
	cy = 0
	images: Images
	data: Data
	canvas: Canvas
	ctx: CanvasRenderingContext2D

	constructor(canvas: Canvas, data: Data, images: Images) {
		this.canvas = canvas
		this.images = images
		this.data = data
		this.ctx = this.canvas.ctx
	}

	you = () => this.data.players().find(p => p.i === this.data.id()) || undefined

	tick = () => {

		const playerToFocus = this.you()
		if (playerToFocus && playerToFocus.tod < 0) {
			this.cx = Math.round((this.canvas.size(playerToFocus.x) + this.canvas.size(playerToFocus.w) * .5) - this.canvas.width() * .5)
			this.cy = Math.round((this.canvas.size(playerToFocus.y) + this.canvas.size(playerToFocus.h) * .5) - this.canvas.height() * .5)
		}

		this.ctx.lineWidth = this.canvas.size(8)
		for (const entity of this.data.entities()) {
			if (entity.e) {
				this.ctx.fillStyle = "#FFF"
				this.ctx.fillRect(
					this.canvas.size(entity.e.x) - this.cx,
					this.canvas.size(entity.e.y) - this.cy,
					this.canvas.size(entity.e.w),
					this.canvas.size(entity.e.h)
				)
				continue
			}
			const {image, x, y} = PROJECTILE_FRAMES[entity.t](entity, Date.now())
			this.ctx.drawImage(
				this.images.loadImage(image),
				x,
				y,
				entity.w,
				entity.h,
				this.canvas.size(entity.x) - this.cx,
				this.canvas.size(entity.y) - this.cy,
				this.canvas.size(entity.w),
				this.canvas.size(entity.h)
			)
		}
		for (const layer of this.data.map()) {
			for (const tile of layer.ls) {
				if (tile.t.i && !tile.p) {
					switch (layer.n) {
					case "solids":
					case "semi_solids":
					case "teleports":
					case "danger":
						this.ctx.drawImage(
							this.images.loadImage(tile.t.i),
							tile.t.x,
							tile.t.y,
							tile.t.w,
							tile.t.h,
							this.canvas.size(tile.x) - this.cx,
							this.canvas.size(tile.y) - this.cy,
							this.canvas.size(tile.w),
							this.canvas.size(tile.h)
						)
						break
					}
				}
			}
		}
		for (const layer of this.data.map().filter(l => l.n === "items")) {
			for (const tileItem of layer.ls) {
				if (tileItem.t.i && tileItem.p) {
					this.ctx.drawImage(
						this.images.loadImage(tileItem.t.i),
						tileItem.t.x,
						tileItem.t.y,
						tileItem.t.w,
						tileItem.t.h,
						this.canvas.size(tileItem.x) - this.cx,
						this.canvas.size(tileItem.y) - this.cy,
						this.canvas.size(tileItem.w),
						this.canvas.size(tileItem.h)
					)
				}
			}
		}

		for (const player of this.data.players().filter(p => p.tod < 0).sort((a, b) => {
			const you_id = (this.you()?.i || "")
			return (a.i === you_id ? 1 : -1) - (b.i === you_id ? 1 : -1) || a.i.localeCompare(b.i)
		})) {

			this.ctx.globalAlpha = player.tdc < 0 ? 1 : 0.5

			const player_w = this.canvas.size(player.w)
			const player_h = this.canvas.size(player.h)
			const player_x = this.canvas.size(player.x)
			const player_y = this.canvas.size(player.y)

			let x = 0
			let y = 0
			if ((player.dmg?.tme || -1) + 100 > Date.now()) {
				y = 16
			}
			if (player.vy < 0) {
				x = 32
			} else if (player.vy > 0) {
				x = 16
			} else if (player.m.u || player.m.d) {
				x = 0
			} else if ((player.m.r || player.m.l) && Math.round((Date.now() / 250) % 1) === 0) {
				x = 16
			}
			const sx = player.l.r ? 1 : 2
			this.ctx.drawImage(
				this.images.loadPlayer(player.uid, player.l.l),
				Math.round(sx + x),
				Math.round(y),
				13,
				16,
				player_x - this.cx,
				player_y - this.cy,
				player_w,
				player_h
			)
			const power = player.pu[player.ps]
			const held = power && ITEMS[power.t].held
			if (held !== undefined) {
				this.ctx.drawImage(
					this.images.loadImage("/img/items.png"),
					player.l.l ? 19 : 0,
					held * 16,
					16,
					16,
					player_x - this.cx,
					player_y - this.cy,
					this.canvas.size(16),
					this.canvas.size(16)
				)
			}
		}
	}
}