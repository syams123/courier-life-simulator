export const activeKeys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'ShiftRight', 'KeyE', 'KeyC'])

export function controls() {
  const input = {
    keys: new Set<string>(), stickX: 0, stickY: 0, throttle: false, brake: false, run: false,
    yaw: 0, pitch: 0.25, interact: false, changeCamera: false,
  }
  return Object.assign(input, {
    hold(field: 'throttle' | 'brake' | 'run', active: boolean) { input[field] = active },
    stick(x: number, y: number) { input.stickX = x; input.stickY = y },
    request(action: 'interact' | 'changeCamera') { input[action] = true },
    consume(action: 'interact' | 'changeCamera') {
      const requested = input[action]
      input[action] = false
      return requested
    },
    setYaw(yaw: number) { input.yaw = yaw },
  })
}
export type Controls = ReturnType<typeof controls>

export function clearControls(input: Controls) {
  input.keys.clear()
  Object.assign(input, { stickX: 0, stickY: 0, throttle: false, brake: false, run: false, interact: false, changeCamera: false })
}

export function axes(input: Controls) {
  const x = Number(input.keys.has('KeyD')) - Number(input.keys.has('KeyA')) + input.stickX
  const y = Number(input.keys.has('KeyW')) - Number(input.keys.has('KeyS')) + input.stickY
  const scale = Math.max(1, Math.hypot(x, y))
  return { x: x / scale, y: y / scale }
}

export function rotateCamera(input: Controls, dx: number, dy: number) {
  input.yaw -= dx * 0.006
  input.pitch = Math.max(0.08, Math.min(0.95, input.pitch + dy * 0.005))
}
