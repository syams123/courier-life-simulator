import { parcelFor, reward, stages } from '../delivery/mission'
import type { Delivery } from '../delivery/mission'
import { bounds, parking, spawn } from '../world/layout'
import type { Point } from '../world/layout'

export interface Profile extends Delivery {
  version: 1
  player: { name: string; position: Point }
  vehicle: { position: Point; heading: number; fuel: number }
}

export function newProfile(): Profile {
  return {
    version: 1, player: { name: 'Kurir MasKurir', position: [...spawn] },
    vehicle: { position: [...parking], heading: Math.PI / 2, fuel: 100 },
    stage: 'briefing', parcel: 'depot', money: 0, xp: 0,
  }
}

function validPoint(point: unknown): point is Point {
  if (!Array.isArray(point) || point.length !== 2) return false
  const [x, z] = point
  return Number.isFinite(x) && Number.isFinite(z) &&
    x > bounds.left && x < bounds.right && z > bounds.north && z < bounds.south
}

export function isProfile(value: unknown): value is Profile {
  if (typeof value !== 'object' || value === null) return false
  const profile = value as Partial<Profile>
  const { player, vehicle, stage } = profile
  return profile.version === 1 && stage !== undefined && stages.includes(stage) &&
    profile.parcel === parcelFor[stage] &&
    profile.money === (stage === 'complete' ? reward.money : 0) &&
    profile.xp === (stage === 'complete' ? reward.xp : 0) &&
    typeof player?.name === 'string' && validPoint(player.position) &&
    vehicle !== undefined && vehicle !== null && validPoint(vehicle.position) &&
    Number.isFinite(vehicle.heading) && Number.isFinite(vehicle.fuel) &&
    vehicle.fuel >= 0 && vehicle.fuel <= 100
}
