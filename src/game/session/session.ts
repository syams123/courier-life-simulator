import { createStore } from 'zustand/vanilla'
import { controls } from '../input/controls'
import { advanceDelivery } from '../delivery/mission'
import type { Action } from '../delivery/mission'
import { safeDismountSpeed } from '../vehicles/driving'
import { customer, deliveryRadius, depotParcel, distance, reach, supervisor } from '../world/layout'
import type { Point } from '../world/layout'
import type { Profile } from './profile'

export interface Frame {
  position: Point
  bike: Profile['vehicle']
  speed: number
  riding: boolean
}

export function target(profile: Profile, frame: Frame): Point | null {
  const targets = {
    briefing: supervisor, pickup: depotParcel, carry: frame.bike.position,
    loaded: frame.riding ? customer : frame.bike.position,
    parked: frame.bike.position, handoff: customer, complete: null,
  }
  return targets[profile.stage]
}

type Interaction = Action | 'mount' | 'dismount' | 'moving'
const prompts: Record<Interaction, string> = {
  accept: 'Terima tugas', pick: 'Ambil paket', load: 'Muat paket', park: 'Parkir dan turun',
  unload: 'Ambil paket dari motor', deliver: 'Serahkan paket', mount: 'Naik motor',
  dismount: 'Turun dari motor', moving: 'Rem sebelum turun',
}

export function interaction(profile: Profile, frame: Frame): Interaction | null {
  const { position, bike } = frame
  if (frame.riding) {
    if (frame.speed > safeDismountSpeed) return 'moving'
    if (profile.stage === 'loaded' && distance(position, customer) <= deliveryRadius) return 'park'
    return 'dismount'
  }
  switch (profile.stage) {
    case 'briefing': if (distance(position, supervisor) <= reach) return 'accept'; break
    case 'pickup': if (distance(position, depotParcel) <= reach) return 'pick'; break
    case 'carry': if (distance(position, bike.position) <= reach) return 'load'; break
    case 'parked': if (distance(position, bike.position) <= reach) return 'unload'; break
    case 'handoff': if (distance(position, customer) <= reach) return 'deliver'; break
  }
  return distance(position, bike.position) <= reach ? 'mount' : null
}

export function interactionLabel(profile: Profile, frame: Frame) {
  const action = interaction(profile, frame)
  return action ? prompts[action] : 'Dekati objek untuk berinteraksi'
}

export function createSession(profile: Profile, save: (profile: Profile) => void) {
  const frame: Frame = { position: profile.player.position, bike: profile.vehicle, speed: 0, riding: false }
  const runtime = { ...frame }
  return {
    input: controls(),
    getRuntime: () => runtime,
    state: createStore(() => ({ profile, frame, notice: '' })),
    save,
  }
}

export type Session = ReturnType<typeof createSession>

export function publish(session: Session) {
  session.state.setState({ frame: { ...session.getRuntime() } })
}

export function checkpoint(session: Session) {
  const frame = session.getRuntime()
  if (frame.riding) return
  const { profile } = session.state.getState()
  const updated = { ...profile, player: { ...profile.player, position: frame.position }, vehicle: frame.bike }
  session.state.setState({ profile: updated })
  session.save(updated)
}

export function interact(session: Session, teleport: (point: Point) => void, exit: () => Point | null) {
  const frame = session.getRuntime()
  const { profile } = session.state.getState()
  const action = interaction(profile, frame)
  if (!action || action === 'moving') return
  session.state.setState({ notice: '' })
  if (action === 'mount') {
    frame.riding = true
    frame.position = frame.bike.position
    teleport(frame.position)
  } else if (action === 'dismount' || action === 'park') {
    const point = exit()
    if (!point) {
      session.state.setState({ notice: 'Ruang turun terhalang. Geser motor sedikit.' })
      return
    }
    frame.riding = false
    frame.speed = 0
    const parkedAt = frame.position
    frame.position = point
    teleport(point)
    if (action === 'park') session.state.setState({ profile: advanceDelivery(profile, action, true, parkedAt) })
    checkpoint(session)
  } else {
    const next = advanceDelivery(profile, action, true, frame.position)
    if (next !== profile) {
      session.state.setState({ profile: next })
      checkpoint(session)
    }
  }
  publish(session)
}
