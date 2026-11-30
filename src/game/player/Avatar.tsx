import { useFrame } from '@react-three/fiber'
import { Clone, useAnimations, useGLTF } from '@react-three/drei'
import { useEffect, useRef } from 'react'
import type { Group } from 'three'

export type Pose = 'idle' | 'walk' | 'run' | 'ride'

// Models face local -Z, use metre units and place their origin at the soles.
export interface AvatarAsset {
  url: string
  clips: Partial<Record<Pose, string>>
}

function GlbAvatar({ asset, pose }: { asset: AvatarAsset; pose: Pose }) {
  const root = useRef<Group>(null)
  const glb = useGLTF(asset.url, false, false)
  const { actions } = useAnimations(glb.animations, root)
  const clip = asset.clips[pose] ?? asset.clips.idle

  useEffect(() => {
    const action = clip ? actions[clip] : null
    action?.reset().fadeIn(0.15).play()
    return () => { action?.fadeOut(0.15) }
  }, [actions, clip])

  return <group ref={root}><Clone object={glb.scene} /></group>
}

function Placeholder({ pose, uniform }: { pose: Pose; uniform: string }) {
  const limbs = useRef<(Group | null)[]>([])
  const phase = useRef(0)
  const seated = pose === 'ride'
  useFrame((_, dt) => {
    phase.current += dt * (pose === 'run' ? 13 : 8)
    const swing = pose === 'walk' || pose === 'run' ? Math.sin(phase.current) * 0.48 : 0
    limbs.current.forEach((limb, index) => {
      if (limb) limb.rotation.x = seated ? (index % 2 === 0 ? 1.1 : 0.9) : swing * (index === 0 || index === 3 ? -1 : 1)
    })
  })
  return (
    <group position-y={seated ? 0.25 : 0}>
      <mesh position={[0, 1.12, 0]} castShadow>
        <boxGeometry args={[0.48, 0.57, 0.29]} /><meshStandardMaterial color={uniform} />
      </mesh>
      <mesh position={[0, 1.56, 0]} castShadow>
        <sphereGeometry args={[0.17, 12, 8]} /><meshStandardMaterial color="#ab7350" />
      </mesh>
      <mesh position={[0, 1.68, -0.025]}>
        <sphereGeometry args={[0.18, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#232a29" />
      </mesh>
      {[-1, 1].map((side, index) => (
        <group key={side}>
          <group position={[side * 0.14, 0.86, 0]} ref={(limb) => { limbs.current[index * 2] = limb }}>
            <mesh position-y={-0.39} castShadow>
              <boxGeometry args={[0.17, 0.78, 0.2]} /><meshStandardMaterial color="#2d363b" />
            </mesh>
            <mesh position={[0, -0.79, -0.045]}>
              <boxGeometry args={[0.19, 0.14, 0.29]} /><meshStandardMaterial color="#231e1b" />
            </mesh>
          </group>
          <group position={[side * 0.31, 1.36, 0]} ref={(limb) => { limbs.current[index * 2 + 1] = limb }}>
            <mesh position-y={-0.25}>
              <boxGeometry args={[0.14, 0.5, 0.16]} /><meshStandardMaterial color={uniform} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  )
}

export function Avatar({ asset, pose = 'idle', uniform = '#ff9e19' }: {
  asset?: AvatarAsset; pose?: Pose; uniform?: string
}) {
  return asset ? <GlbAvatar asset={asset} pose={pose} /> : <Placeholder pose={pose} uniform={uniform} />
}
