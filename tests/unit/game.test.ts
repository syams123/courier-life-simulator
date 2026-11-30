import { describe, expect, it } from 'vitest'
import { advanceDelivery } from '../../src/game/delivery/mission'
import type { Action } from '../../src/game/delivery/mission'
import { axes, clearControls, controls, rotateCamera } from '../../src/game/input/controls'
import type { Profile } from '../../src/game/session/profile'
import { isProfile, newProfile } from '../../src/game/session/profile'
import { createSession, interact, interaction } from '../../src/game/session/session'
import { drive, topSpeed } from '../../src/game/vehicles/driving'
import { customer, depotParcel, parking, spawn, supervisor } from '../../src/game/world/layout'
import type { Point } from '../../src/game/world/layout'

describe('Pengiriman pertama', () => {
  const route: [Action, Point][] = [
    ['accept', supervisor], ['pick', depotParcel], ['load', parking],
    ['park', customer], ['unload', customer], ['deliver', customer],
  ]

  it('memvalidasi lokasi, urutan, paket, dan memberi imbalan satu kali', () => {
    let profile = newProfile()
    expect(advanceDelivery(profile, 'deliver', true, customer)).toBe(profile)
    expect(advanceDelivery(profile, 'accept', true, customer)).toBe(profile)
    for (const [action, point] of route) {
      expect(advanceDelivery(profile, action, false, point)).toBe(profile)
      if (action === 'park' || action === 'deliver') {
        expect(advanceDelivery(profile, action, true, spawn)).toBe(profile)
      }
      if (action === 'deliver') {
        const empty = { ...profile, parcel: 'depot' as const }
        expect(advanceDelivery(empty, action, true, point)).toBe(empty)
      }
      profile = advanceDelivery(profile, action, true, point)
    }
    expect(profile).toMatchObject({ stage: 'complete', parcel: 'delivered', money: 25_000, xp: 40 })
    expect(isProfile(profile)).toBe(true)
    expect(advanceDelivery(profile, 'deliver', true, customer)).toBe(profile)
  })

  it('menolak turun saat bergerak atau ruang turun terhalang', () => {
    const initial = { ...newProfile(), stage: 'loaded' as const, parcel: 'vehicle' as const }
    const saves: Profile[] = []
    const session = createSession(initial, (profile) => { saves.push(profile) })
    const frame = session.getRuntime()
    frame.position = parking
    interact(session, () => {}, () => null)
    expect(frame.riding).toBe(true)
    frame.speed = 6
    expect(interaction(initial, frame)).toBe('moving')
    interact(session, () => {}, () => spawn)
    expect(frame.riding).toBe(true)
    frame.speed = 0
    interact(session, () => {}, () => null)
    expect(frame.riding).toBe(true)
    expect(session.state.getState().notice).toMatch(/terhalang/)
    interact(session, () => {}, () => [6, 7])
    expect(frame.riding).toBe(false)
    expect(session.state.getState().profile.stage).toBe('loaded')
    expect(saves).toMatchObject([{ stage: 'loaded', parcel: 'vehicle', player: { position: [6, 7] } }])
  })
})

describe('Kontrol', () => {
  it('membatasi gerakan diagonal, membatasi pitch, dan mereset input tertahan', () => {
    const input = controls()
    input.keys.add('KeyW')
    input.stick(0.9, 0)
    const { x, y } = axes(input)
    expect(Math.hypot(x, y)).toBeCloseTo(1)
    rotateCamera(input, 50, 999)
    expect(input.yaw).toBeCloseTo(-0.3)
    expect(input.pitch).toBe(0.95)
    input.hold('throttle', true)
    input.request('interact')
    expect(input.consume('interact')).toBe(true)
    expect(input.consume('interact')).toBe(false)
    clearControls(input)
    expect(axes(input)).toEqual({ x: 0, y: 0 })
    expect(input.throttle).toBe(false)
  })

  it('membatasi kecepatan dan memprioritaskan rem', () => {
    const sprint = drive(topSpeed, 0, 1, true, false, 100, 1 / 60)
    expect(sprint.speed).toBe(topSpeed)
    expect(sprint.heading).toBeGreaterThan(0)
    expect(sprint.fuel).toBeLessThan(100)
    expect(drive(7, 0, 0, true, true, 100, 0.1)).toMatchObject({ speed: 5.8, fuel: 100 })
    expect(drive(0, 0, 0, true, false, 0, 1).speed).toBe(0)
  })
})
