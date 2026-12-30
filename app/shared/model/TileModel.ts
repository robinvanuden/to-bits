import PowerUpModel from "./PowerUpModel"
import TextureModel from "./TextureModel"

export interface TileLayerModel {
	n: string,
	ls: TileModel[]
}

export default interface TileModel {
	x: number
	y: number
	w: number
	h: number
	p: PowerUpModel | undefined,
	t: TextureModel
}