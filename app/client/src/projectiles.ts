import ProjectileModel, {ProjectileType} from "../../shared/model/ProjectileModel"

interface Frame {
	image: string
	x: number // position of the frame in the image
	y: number
}

const FRAME_SIZE = 16

const bombFrame = (age: number): number => {
	if (age <= 1000) return 0
	// Blinks when it's about to explode
	return Math.round(age / 150) % 2 === 0 ? 2 : 1
}

// Which part of which image to draw, the size of the frame is the size of the projectile
export const PROJECTILE_FRAMES: Record<ProjectileType, (projectile: ProjectileModel, now: number) => Frame> = {
	ARROW: ({vx, w}) => ({image: "/img/arrow.png", x: vx <= 0 ? w + 2 : 1, y: 6}),
	BOMB: ({s}, now) => ({image: "/img/bomb.png", x: 3 + bombFrame(now - s) * FRAME_SIZE, y: 2}),
	BOOMERANG: ({s}, now) => ({image: "/img/boomerang.png", x: 4 + Math.round((now - s) / 100) % 4 * FRAME_SIZE, y: 4}),
	FIREBALL: () => ({image: "/img/fireball.png", x: 4, y: 4})
}
