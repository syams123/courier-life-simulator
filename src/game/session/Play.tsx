import { useProgress } from '@react-three/drei'
import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { useStore } from 'zustand'
import { usePreferences } from '../../app/preferencesStore'
import { activeKeys, clearControls, rotateCamera } from '../input/controls'
import { TouchControls } from '../input/TouchControls'
import { Hud } from './Hud'
import { Scene } from './Scene'
import { checkpoint } from './session'
import type { Session } from './session'

function supportsWebGL2() {
  try {
    const context = document.createElement('canvas').getContext('webgl2')
    if (!context) return false
    context.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

export default function Play({ session, fresh, leave, saveStatus }: {
  session: Session; fresh: boolean; leave: () => void; saveStatus: 'idle' | 'saving' | 'error'
}) {
  const [supported] = useState(supportsWebGL2)
  const [ready, setReady] = useState(false)
  const [paused, setPaused] = useState(false)
  const [contextLost, setContextLost] = useState(false)
  const { quality, reduceMotion } = usePreferences()
  const riding = useStore(session.state, (state) => state.frame.riding)
  const { progress, total } = useProgress()
  const stage = useRef<HTMLDivElement>(null)
  const pauseButton = useRef<HTMLButtonElement>(null)
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null)
  const { input } = session
  const playable = ready && !paused && !contextLost

  useEffect(() => {
    const element = stage.current
    if (!element) return
    const lost = (event: Event) => {
      event.preventDefault()
      clearControls(input)
      setContextLost(true)
      setPaused(true)
    }
    const restored = () => setContextLost(false)
    element.addEventListener('webglcontextlost', lost, true)
    element.addEventListener('webglcontextrestored', restored, true)
    return () => {
      element.removeEventListener('webglcontextlost', lost, true)
      element.removeEventListener('webglcontextrestored', restored, true)
    }
  }, [input])

  useEffect(() => {
    function down(event: KeyboardEvent) {
      if (event.code === 'Escape' && !event.repeat && ready && !contextLost) {
        setPaused((value) => !value)
        return
      }
      if (!playable || !activeKeys.has(event.code)) return
      event.preventDefault()
      if (event.code === 'KeyE' && !event.repeat) input.request('interact')
      if (event.code === 'KeyC' && !event.repeat) input.request('changeCamera')
      input.keys.add(event.code)
    }

    function up(event: KeyboardEvent) { input.keys.delete(event.code) }
    function reset() {
      clearControls(input)
      pointer.current = null
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', reset)
    document.addEventListener('visibilitychange', reset)
    if (paused) pauseButton.current?.focus()
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', reset)
      document.removeEventListener('visibilitychange', reset)
      reset()
    }
  }, [input, playable, paused, ready, contextLost])

  function beginLook(event: PointerEvent<HTMLDivElement>) {
    if (!playable || event.button !== 0 || pointer.current) return
    if (!(event.target instanceof HTMLCanvasElement)) return
    event.currentTarget.setPointerCapture(event.pointerId)
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
  }

  function look(event: PointerEvent<HTMLDivElement>) {
    const previous = pointer.current
    if (previous?.id !== event.pointerId) return
    rotateCamera(input, event.clientX - previous.x, event.clientY - previous.y)
    pointer.current = { id: previous.id, x: event.clientX, y: event.clientY }
  }

  function stopLook(event: PointerEvent<HTMLDivElement>) {
    if (pointer.current?.id === event.pointerId) pointer.current = null
  }

  function sceneReady() {
    if (fresh) checkpoint(session)
    setReady(true)
  }

  function stopGame() {
    if (ready && !contextLost) checkpoint(session)
    leave()
  }

  if (!supported) {
    return <div className="game-overlay"><div className="game-dialog" role="alert">
      <h1>WebGL 2 tidak tersedia</h1>
      <p>Aktifkan akselerasi grafis atau buka MasKurir di browser yang mendukung WebGL 2.</p>
      <button type="button" onClick={leave}>Kembali ke menu</button>
    </div></div>
  }

  return (
    <div className="game-stage" ref={stage} onPointerDown={beginLook} onPointerMove={look}
      onPointerUp={stopLook} onPointerCancel={stopLook} onLostPointerCapture={stopLook}>
      <Scene session={session} quality={quality} paused={!playable} reducedMotion={reduceMotion} onReady={sceneReady} />
      {ready && <Hud session={session} onPause={() => setPaused(true)} />}
      {playable && <TouchControls input={input} riding={riding} />}
      {playable && saveStatus === 'error' && <div className="save-error" role="alert">Autosave gagal. Berhenti dan kembali ke menu untuk mencoba lagi.</div>}
      {!ready && !contextLost && <div className="game-overlay"><div className="game-dialog loading-dialog" role="status">
        <img src="/icons/mark.svg" alt="" width="64" height="64" />
        <p>Menyiapkan distrik dan fisika…</p>
        {total > 0
          ? <progress max={100} value={progress} aria-label="Progres pemuatan aset" />
          : <progress max={2} value={1} aria-label="Tahap pemuatan permainan" />}
        <button type="button" onClick={leave}>Batal</button>
      </div></div>}
      {(paused || contextLost) && <div className="game-overlay"><section className="game-dialog" role="dialog" aria-modal="true" aria-label="Jeda">
        <h1>{contextLost ? 'Koneksi grafis terputus' : 'Permainan dijeda'}</h1>
        {contextLost && <p>Menunggu pemulihan grafis. Progres dari checkpoint dapat dibuka kembali melalui menu.</p>}
        {riding && <p>Untuk menyimpan posisi baru, parkir dan turun dari motor.</p>}
        <div className="pause-actions">
          <button type="button" ref={pauseButton} disabled={contextLost} onClick={() => setPaused(false)}>Kembali bermain</button>
          <button type="button" className="secondary-button" onClick={stopGame}>Kembali ke menu</button>
        </div>
      </section></div>}
    </div>
  )
}
