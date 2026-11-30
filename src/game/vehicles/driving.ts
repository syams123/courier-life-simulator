export const safeDismountSpeed = 0.75
export const topSpeed = 12

export function drive(speed: number, heading: number, steer: number, throttle: boolean, brake: boolean, fuel: number, dt: number) {
  const accelerating = throttle && !brake && fuel > 0
  const acceleration = brake ? -12 : accelerating ? 4.4 : -2.6
  const nextSpeed = Math.max(0, Math.min(topSpeed, speed + acceleration * dt))
  const nextHeading = heading + steer * Math.min(1, nextSpeed / 2.5) * 1.55 * dt
  return {
    speed: nextSpeed, heading: nextHeading,
    fuel: Math.max(0, fuel - (accelerating ? nextSpeed * dt * 0.075 : 0)),
  }
}
