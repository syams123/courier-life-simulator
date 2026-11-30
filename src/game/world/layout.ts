export type Point = [x: number, z: number]

export const spawn: Point = [0, 4]
export const supervisor: Point = [0, 1.8]
export const depotParcel: Point = [3, 2.2]
export const parking: Point = [6, 6]
export const customer: Point = [34, 8.7]
export const bounds = { left: -13, right: 49, north: -19, south: 19 }
export const reach = 2.5
export const deliveryRadius = 7

export function distance(a: Point, b: Point) {
  return Math.hypot(a[0] - b[0], a[1] - b[1])
}

export const roads = [
  { x: 18, z: 6, width: 59, depth: 6 },
  { x: 15, z: -3, width: 5, depth: 18 },
  { x: 40, z: -5, width: 5, depth: 19 },
  { x: 27.5, z: -13, width: 31, depth: 5 },
]

export const houses = [
  { x: 23, z: 13, color: '#d5ad87' }, { x: 34, z: 13, color: '#bed0b8' },
  { x: 44, z: 13, color: '#dec89e' }, { x: 24, z: -3, color: '#ced0b7' },
  { x: 33, z: -3, color: '#e0ae91' }, { x: 5, z: -11, color: '#b6c4c0' },
  { x: -5, z: 13, color: '#d7c6a7' },
]
