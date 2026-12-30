import {v4} from "uuid"
import PowerUpModel, {PowerType} from "../../shared/model/PowerUpModel"
import {ITEMS} from "../../shared/items"

export default class PowerUp {

	private readonly _id: string
	private readonly _type: PowerType
	private _uses: number

	constructor(type: PowerType) {
		this._id = v4()
		this._type = type
		this._uses = ITEMS[type].uses
	}

	get type() {
		return this._type
	}

	get uses() {
		return this._uses
	}

	public usePower = () => this._uses--

	public equals = (powerUp: PowerUp) => powerUp._id === this._id

	public notEquals = (powerUp: PowerUp) => powerUp._id !== this._id

	public static toString = (type: PowerType) => PowerType[type].toString()

	private static randomType = (): PowerType => {
		const index = Object.keys(PowerType).map(Number).filter(Number.isInteger)
		return Math.round(Math.random() * (index.length - 1)) as PowerType
	}

	public static random = () => new PowerUp(PowerUp.randomType())

	public toModel = (): PowerUpModel => ({
		id: this._id,
		u: this.uses,
		t: this.type.valueOf()
	})
}

