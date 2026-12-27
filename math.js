import { Vector3 } from 'three'
export const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z)
export const clamp = (v, min, max) => Math.max(min, Math.min(max, v))
