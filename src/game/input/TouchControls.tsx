import { useRef } from 'react'
import type { PointerEvent } from 'react'
import type { Controls } from './controls'

function Hold({ label, input, field }: { label: string; input: Controls; field: 'throttle' | 'brake' | 'run' }) {
  function release() { input.hold(field, false) }
  return (
    <button type="button" className="touch-button" onPointerDown={(event) => {
      event.currentTarget.setPointerCapture(event.pointerId)
      input.hold(field, true)
    }} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
      {label}
    </button>
  )
}

export function TouchControls({ input, riding }: { input: Controls; riding: boolean }) {
  const stick = useRef<HTMLDivElement>(null)
  const active = useRef<number | null>(null)

  function move(event: PointerEvent<HTMLDivElement>) {
    if (active.current !== event.pointerId) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const max = bounds.width * 0.34
    const x = (event.clientX - bounds.left - bounds.width / 2) / max
    const y = (event.clientY - bounds.top - bounds.height / 2) / max
    const magnitude = Math.max(1, Math.hypot(x, y))
    input.stick(x / magnitude, -y / magnitude)
    stick.current?.style.setProperty('transform', `translate(${input.stickX * max}px, ${-input.stickY * max}px)`)
  }

  function release(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerId !== active.current) return
    active.current = null
    input.stick(0, 0)
    stick.current?.style.removeProperty('transform')
  }

  return (
    <div className="touch-controls">
      <div role="group" aria-label={riding ? 'Joystick setir' : 'Joystick gerak'} className="joystick"
        onPointerDown={(event) => {
          if (active.current !== null) return
          active.current = event.pointerId
          event.currentTarget.setPointerCapture(event.pointerId)
          move(event)
        }}
        onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
        <div ref={stick} className="joystick-knob" />
      </div>
      <div className="touch-actions">
        {riding ? (
          <>
            <Hold label="Gas" input={input} field="throttle" />
            <Hold label="Rem" input={input} field="brake" />
            <button type="button" className="touch-button" onClick={() => { input.request('changeCamera') }}>Kamera</button>
          </>
        ) : <Hold label="Lari" input={input} field="run" />}
        <button type="button" className="touch-button touch-interact" onClick={() => { input.request('interact') }}>Interaksi</button>
      </div>
    </div>
  )
}
