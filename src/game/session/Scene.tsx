import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { Suspense } from 'react'
import { useStore } from 'zustand'
import { Controller } from '../player/Controller'
import { Neighborhood } from '../world/Neighborhood'
import type { Quality } from '../../platform/storage/database'
import type { Session } from './session'
import { protagonist } from '../player/assets'

const presets = {
  low: { dpr: 1, shadow: 0, antialias: false },
  medium: { dpr: 1.35, shadow: 1024, antialias: true },
  high: { dpr: 1.8, shadow: 2048, antialias: true },
}

export function Scene({ session, quality, paused, freezeRendering, reducedMotion, onReady }: {
  session: Session; quality: Quality; paused: boolean; freezeRendering: boolean; reducedMotion: boolean; onReady: () => void
}) {
  const parcel = useStore(session.state, (state) => state.profile.parcel)
  const preset = presets[quality]
  const mobile = matchMedia('(pointer: coarse)').matches
  return (
    <Canvas
      frameloop={freezeRendering ? 'demand' : 'always'}
      dpr={[1, Math.min(mobile ? 1.25 : 1.8, preset.dpr)]}
      shadows={Boolean(preset.shadow)}
      camera={{ fov: 58, near: 0.1, far: 105 }}
      gl={{ antialias: preset.antialias, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={['#bbc9c1']} />
      <fog attach="fog" args={['#bbc9c1', 36, 90]} />
      <hemisphereLight args={['#f9f3db', '#747a53', 2.05]} />
      <directionalLight position={[18, 23, 12]} intensity={2.6} color="#fff1cb" castShadow={Boolean(preset.shadow)}
        shadow-mapSize={[preset.shadow || 256, preset.shadow || 256]} shadow-camera-left={-28}
        shadow-camera-right={28} shadow-camera-bottom={-23} shadow-camera-top={23}
        shadow-camera-far={65} shadow-normalBias={0.035} />
      <Suspense fallback={null}>
        <Physics paused={paused} timeStep={1 / 60} colliders={false}>
          <Neighborhood parcel={parcel} />
          <Controller session={session} onReady={onReady} paused={paused} reducedMotion={reducedMotion} asset={protagonist} />
        </Physics>
      </Suspense>
    </Canvas>
  )
}
