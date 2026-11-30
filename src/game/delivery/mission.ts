import { customer, deliveryRadius, depotParcel, distance, reach, supervisor } from '../world/layout'
import type { Point } from '../world/layout'

export const stages = ['briefing', 'pickup', 'carry', 'loaded', 'parked', 'handoff', 'complete'] as const
export type Stage = typeof stages[number]
export type Action = 'accept' | 'pick' | 'load' | 'park' | 'unload' | 'deliver'
export type Parcel = 'depot' | 'player' | 'vehicle' | 'delivered'

export const reward = { money: 25_000, xp: 40 }

const route: Record<Exclude<Stage, 'complete'>, [Action, Stage]> = {
  briefing: ['accept', 'pickup'],
  pickup: ['pick', 'carry'],
  carry: ['load', 'loaded'],
  loaded: ['park', 'parked'],
  parked: ['unload', 'handoff'],
  handoff: ['deliver', 'complete'],
}

export const parcelFor: Record<Stage, Parcel> = {
  briefing: 'depot', pickup: 'depot', carry: 'player', loaded: 'vehicle',
  parked: 'vehicle', handoff: 'player', complete: 'delivered',
}

export interface Delivery {
  stage: Stage
  parcel: Parcel
  money: number
  xp: number
}

export function advanceDelivery<T extends Delivery>(state: T, action: Action, near: boolean, position: Point): T {
  if (!near || state.stage === 'complete' || state.parcel !== parcelFor[state.stage]) return state
  const [expected, next] = route[state.stage]
  if (action !== expected) return state
  if (action === 'accept' && distance(position, supervisor) > reach) return state
  if (action === 'pick' && distance(position, depotParcel) > reach) return state
  if (action === 'deliver' && distance(position, customer) > reach) return state
  if (action === 'park' && distance(position, customer) > deliveryRadius) return state
  return {
    ...state,
    stage: next,
    parcel: parcelFor[next],
    money: state.money + (next === 'complete' ? reward.money : 0),
    xp: state.xp + (next === 'complete' ? reward.xp : 0),
  }
}

export const missionText: Record<Stage, string> = {
  briefing: 'Temui supervisor di depan gudang.',
  pickup: 'Ambil paket di meja pengambilan.',
  carry: 'Muat paket ke boks motor.',
  loaded: 'Bawa paket ke rumah pelanggan. Berhenti dan turun di area tujuan.',
  parked: 'Ambil paket dari boks motor.',
  handoff: 'Serahkan paket kepada pelanggan.',
  complete: 'Paket diterima. Imbalan dan XP sudah ditambahkan.',
}
