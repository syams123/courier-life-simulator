import { useFrame } from '@react-three/fiber'
import { CapsuleCollider, RigidBody, useBeforePhysicsStep, useRapier } from '@react-three/rapier'
import type { RapierCollider, RapierRigidBody } from '@react-three/rapier'
import { useEffect, useRef, useState } from 'react'
import { Quaternion, Vector3 } from 'three'
import type { Group } from 'three'
import { useStore } from 'zustand'
import { axes } from '../input/controls'
import { interact, publish, target } from '../session/session'
import type { Session } from '../session/session'
import { drive } from '../vehicles/driving'
import { Motorcycle } from '../vehicles/Motorcycle'
import type { Point } from '../world/layout'
import { Avatar } from './Avatar'
import type { AvatarAsset, Pose } from './Avatar'

const height = 0.82
const bodyRotation = new Quaternion()
const focus = new Vector3()
const desiredCamera = new Vector3()
const rayDirection = new Vector3()
const capsuleHalfHeight = 0.43
const pedestrianRadius = 0.32
const bikeRadius = 0.59

export function Controller({ session, onReady, paused, reducedMotion, asset }: {
  session: Session; onReady: () => void; paused: boolean; reducedMotion: boolean; asset?: AvatarAsset
}) {
  const { world, rapier } = useRapier()
  const physics = useRef<ReturnType<typeof world.createCharacterController> | null>(null)
  const body = useRef<RapierRigidBody>(null)
  const collider = useRef<RapierCollider>(null)
  const avatar = useRef<Group>(null)
  const bike = useRef<Group>(null)
  const marker = useRef<Group>(null)
  const [pose, setPose] = useState<Pose>('idle')
  const profile = useStore(session.state, (state) => state.profile)
  const ready = useRef(false)
  const local = useRef({ ySpeed: 0, facing: 0, closeCamera: false, sinceHud: 0, pose: 'idle' as Pose, snap: true })
  const [start] = useState<[number, number, number]>(() => {
    const [x, z] = session.getRuntime().position
    return [x, height + 0.025, z]
  })

  useEffect(() => {
    const controller = world.createCharacterController(0.025)
    controller.enableSnapToGround(0.2)
    physics.current = controller
    return () => {
      world.removeCharacterController(controller)
      physics.current = null
    }
  }, [world])

  useBeforePhysicsStep(() => {
    const rigidBody = body.current
    const shape = collider.current
    const controller = physics.current
    if (paused || !rigidBody || !shape || !controller) return
    const { input } = session
    const runtime = session.getRuntime()
    const movement = local.current
    const dt = world.timestep
    const axis = axes(input)
    const interactionRequested = input.consume('interact')
    if (interactionRequested) {
      const previouslyRiding = runtime.riding
      interact(session, ([x, z]) => {
        const position = { x, y: height + 0.025, z }
        rigidBody.setTranslation(position, true)
        rigidBody.setNextKinematicTranslation(position)
        movement.ySpeed = 0
        movement.snap = true
      }, () => {
        const { heading } = runtime.bike
        const exitShape = new rapier.Capsule(capsuleHalfHeight, pedestrianRadius)
        for (const side of [1, -1]) {
          const [x, z] = runtime.position
          const candidate: Point = [x + Math.cos(heading) * side * 1.23, z + Math.sin(heading) * side * 1.23]
          const hit = world.castShape(
            { x, y: height, z }, bodyRotation,
            { x: candidate[0] - x, y: 0, z: candidate[1] - z },
            exitShape, 0, 1, true, undefined, undefined, shape,
          )
          if (!hit) return candidate
        }
        return null
      })
      if (previouslyRiding !== runtime.riding) {
        shape.setShape(new rapier.Capsule(runtime.riding ? 0.16 : capsuleHalfHeight, runtime.riding ? bikeRadius : pedestrianRadius))
        input.setYaw(runtime.riding ? 0 : input.yaw + runtime.bike.heading)
        movement.closeCamera = false
        return
      }
    }
    if (input.consume('changeCamera') && runtime.riding) movement.closeCamera = !movement.closeCamera

    let x: number
    let z: number
    let nextPose: Pose
    if (runtime.riding) {
      const result = drive(runtime.speed, runtime.bike.heading, axis.x,
        input.throttle || input.keys.has('KeyW'), input.brake || input.keys.has('KeyS'), runtime.bike.fuel, dt)
      runtime.speed = result.speed
      runtime.bike = { ...runtime.bike, heading: result.heading, fuel: result.fuel }
      x = Math.sin(result.heading) * result.speed * dt
      z = -Math.cos(result.heading) * result.speed * dt
      movement.facing = result.heading
      nextPose = 'ride'
    } else {
      const moving = Math.hypot(axis.x, axis.y) > 0.06
      const running = input.run || input.keys.has('ShiftLeft') || input.keys.has('ShiftRight')
      const speed = running ? 6.1 : 3.05
      x = (Math.cos(input.yaw) * axis.x + Math.sin(input.yaw) * axis.y) * speed * dt
      z = (Math.sin(input.yaw) * axis.x - Math.cos(input.yaw) * axis.y) * speed * dt
      if (moving) movement.facing = Math.atan2(x, -z)
      nextPose = moving ? (running ? 'run' : 'walk') : 'idle'
    }
    if (movement.pose !== nextPose) {
      movement.pose = nextPose
      setPose(nextPose)
    }

    movement.ySpeed = Math.max(-12, movement.ySpeed - 22 * dt)
    controller.computeColliderMovement(shape, { x, y: movement.ySpeed * dt, z })
    const shift = controller.computedMovement()
    const origin = rigidBody.translation()
    if (controller.computedGrounded()) movement.ySpeed = 0
    const next = { x: origin.x + shift.x, y: origin.y + shift.y, z: origin.z + shift.z }
    rigidBody.setNextKinematicTranslation(next)
    runtime.position = [next.x, next.z]
    if (runtime.riding) {
      runtime.bike = { ...runtime.bike, position: runtime.position }
      if (runtime.speed > 0.1) runtime.speed = Math.min(runtime.speed, Math.hypot(shift.x, shift.z) / dt)
    }
    movement.sinceHud += dt
    if (movement.sinceHud >= 0.09 || interactionRequested) {
      movement.sinceHud = 0
      publish(session)
    }
  })

  useFrame(({ camera, size }, dt) => {
    const rigidBody = body.current
    if (!rigidBody || !physics.current || !avatar.current || !bike.current || !marker.current) return
    const motion = local.current
    const { input } = session
    const runtime = session.getRuntime()
    const position = rigidBody.translation()
    avatar.current.position.set(position.x, position.y - height, position.z)
    avatar.current.rotation.y = -motion.facing
    bike.current.position.set(runtime.bike.position[0], runtime.riding ? position.y - height : 0, runtime.bike.position[1])
    bike.current.rotation.y = -runtime.bike.heading
    const destination = target(profile, runtime)
    marker.current.visible = destination !== null
    if (destination) marker.current.position.set(destination[0], 2.32, destination[1])

    const yaw = input.yaw + (runtime.riding ? runtime.bike.heading : 0)
    const chaseDistance = runtime.riding ? (motion.closeCamera ? 2.6 : 6.8) : 4.75
    const distance = size.width < size.height * 0.85 ? chaseDistance * 1.28 : chaseDistance
    const horizontal = Math.cos(input.pitch) * distance
    focus.set(position.x, position.y + (runtime.riding ? 0.68 : 0.48), position.z)
    desiredCamera.set(
      focus.x - Math.sin(yaw) * horizontal, focus.y + Math.sin(input.pitch) * distance + 0.45,
      focus.z + Math.cos(yaw) * horizontal,
    )
    rayDirection.subVectors(desiredCamera, focus).normalize()
    const obstruction = world.castRay(new rapier.Ray(focus, rayDirection), desiredCamera.distanceTo(focus), true,
      undefined, undefined, collider.current ?? undefined)
    if (obstruction) desiredCamera.copy(focus).addScaledVector(rayDirection, Math.max(0.2, obstruction.timeOfImpact - 0.2))
    if (motion.snap || reducedMotion || obstruction) camera.position.copy(desiredCamera)
    else camera.position.lerp(desiredCamera, 1 - Math.exp(-12 * dt))
    camera.lookAt(focus)
    motion.snap = false
    if (!ready.current) {
      ready.current = true
      onReady()
    }
  })

  return (
    <>
      <RigidBody ref={body} position={start} type="kinematicPosition" colliders={false}>
        <CapsuleCollider ref={collider} args={[capsuleHalfHeight, pedestrianRadius]} />
      </RigidBody>
      <group ref={avatar}>
        <Avatar pose={pose} asset={asset} />
        {profile.parcel === 'player' && pose !== 'ride' && (
          <mesh position={[0, 0.98, -0.33]} castShadow>
            <boxGeometry args={[0.39, 0.35, 0.3]} /><meshStandardMaterial color="#c88c4d" />
          </mesh>
        )}
      </group>
      <group ref={bike}><Motorcycle loaded={profile.parcel === 'vehicle'} /></group>
      <group ref={marker}>
        <mesh rotation-z={Math.PI}>
          <coneGeometry args={[0.25, 0.45, 4]} /><meshBasicMaterial color="#ff9e19" depthTest={false} />
        </mesh>
      </group>
    </>
  )
}
