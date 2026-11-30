import { CuboidCollider } from '@react-three/rapier'
import { Instance, Instances } from '@react-three/drei'
import { useEffect, useState } from 'react'
import { Avatar } from '../player/Avatar'
import type { Profile } from '../session/profile'
import { bounds, customer, depotParcel, houses, roads, supervisor } from './layout'
import { Sign } from './Sign'
import { groundTexture } from './textures'

type XYZ = [number, number, number]

function Block({ at, size, color, solid = false, shadow = false }: {
  at: XYZ; size: XYZ; color: string; solid?: boolean; shadow?: boolean
}) {
  return (
    <>
      <mesh position={at} castShadow={shadow} receiveShadow>
        <boxGeometry args={size} /><meshStandardMaterial color={color} />
      </mesh>
      {solid && <CuboidCollider position={at} args={[size[0] / 2, size[1] / 2, size[2] / 2]} />}
    </>
  )
}

function House({ x, z, color }: typeof houses[number]) {
  const front = z > 6 ? -1 : 1
  return (
    <group position={[x, 0, z]} rotation-y={front === -1 ? Math.PI : 0}>
      <Block at={[0, 1.48, 0]} size={[6.3, 2.96, 5.2]} color={color} solid shadow />
      <Block at={[0, 0.095, 3.5]} size={[6.8, 0.19, 2.25]} color="#a8a18a" />
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 1.68, 3.43, 0]} rotation-z={-side * 0.31} castShadow receiveShadow>
          <boxGeometry args={[3.65, 0.2, 5.9]} /><meshStandardMaterial color="#75422f" roughness={0.95} />
        </mesh>
      ))}
      <Block at={[0, 1.02, 2.63]} size={[1, 2.04, 0.1]} color="#655749" />
      {[-1.87, 1.87].map((offset) => (
        <group key={offset} position-x={offset}>
          <Block at={[0, 1.51, 2.635]} size={[1.36, 1.08, 0.11]} color="#ede0c5" />
          <Block at={[0, 1.51, 2.7]} size={[1.2, 0.91, 0.03]} color="#415b5d" />
          <Block at={[0, 1.51, 2.73]} size={[0.055, 0.91, 0.03]} color="#dad8bd" />
        </group>
      ))}
      <Block at={[-2.38, 0.43, 4.7]} size={[1.65, 0.86, 0.16]} color="#a19c8a" solid />
      <Block at={[2.38, 0.43, 4.7]} size={[1.65, 0.86, 0.16]} color="#a19c8a" solid />
    </group>
  )
}

const trees = [
  [-9, -12], [-5, -7], [8, -16], [10, -8], [18, -17], [26, -17], [34, -17], [44, -16],
  [46, -9], [46, 0], [48, 11], [39, 16], [28, 16], [17, 15], [11, 13], [4, 15], [-10, 13],
] as const

function Foliage() {
  return (
    <>
      <Instances limit={trees.length} range={trees.length}>
        <cylinderGeometry args={[0.12, 0.24, 3.2, 7]} /><meshStandardMaterial color="#756046" />
        {trees.map(([x, z]) => <Instance key={x + ':' + z} position={[x, 1.6, z]} />)}
      </Instances>
      <Instances limit={trees.length * 3} range={trees.length * 3} castShadow>
        <icosahedronGeometry args={[1, 1]} /><meshStandardMaterial roughness={1} />
        {trees.flatMap(([x, z], index) => [-1, 0, 1].map((offset) => (
          <Instance key={index + ':' + offset} position={[x + offset * 0.85, 3.4 - Math.abs(offset) * 0.35, z]}
            color={['#486237', '#526f3c', '#658144'][index % 3]} scale={[1.38, 1.15, 1.4]} />
        )))}
      </Instances>
      {trees.map(([x, z]) => <CuboidCollider key={x + ':' + z} position={[x, 1.5, z]} args={[0.22, 1.5, 0.22]} />)}
    </>
  )
}

function StreetDetails() {
  const [surfaces] = useState(() => roads.map(({ width, depth }) => {
    const texture = groundTexture('#4b504d')
    texture.repeat.set(width / 3, depth / 3)
    return texture
  }))
  useEffect(() => () => surfaces.forEach((texture) => texture.dispose()), [surfaces])
  return (
    <>
      {roads.map(({ x, z, width, depth }, index) => (
        <mesh key={x + ':' + z} position={[x, 0.03 + index * 0.001, z]} rotation-x={-Math.PI / 2} receiveShadow>
          <planeGeometry args={[width, depth]} /><meshStandardMaterial map={surfaces[index]} roughness={1} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <Block key={side} at={[18, 0.047, 6 + side * 3.9]} size={[59, 0.047, 1]} color="#afab99" />
      ))}
      <Instances limit={17} range={17}>
        <boxGeometry args={[1.3, 0.014, 0.08]} /><meshStandardMaterial color="#dbd2ac" />
        {Array.from({ length: 17 }, (_, index) => <Instance key={index} position={[9 + index * 2.2, 0.04, 6]} />)}
      </Instances>
      {[11, 21, 30, 41].map((x) => (
        <group key={x} position={[x, 0, 10]}>
          <Block at={[0, 2, 0]} size={[0.09, 4, 0.09]} color="#404847" solid />
          <Block at={[0, 3.91, -0.34]} size={[0.13, 0.1, 0.72]} color="#404847" />
          <Block at={[0, 3.86, -0.75]} size={[0.27, 0.1, 0.26]} color="#c4bca0" />
        </group>
      ))}
      {[-0.6, 0.8, 2.2, 3.6].map((offset) => (
        <Block key={offset} at={[5.8 + offset, 0.049, 4.6]} size={[0.065, 0.014, 2.4]} color="#e5ba66" />
      ))}
    </>
  )
}

export function Neighborhood({ parcel }: { parcel: Profile['parcel'] }) {
  return (
    <>
      <Block at={[18, -0.18, 0]} size={[64, 0.36, 40]} color="#8b945c" solid />
      {[bounds.left, bounds.right].map((x) => <CuboidCollider key={x} position={[x, 1.5, 0]} args={[0.2, 1.5, 19]} />)}
      {[bounds.north, bounds.south].map((z) => <CuboidCollider key={z} position={[18, 1.5, z]} args={[31, 1.5, 0.2]} />)}
      <StreetDetails />
      <Block at={[-0.75, 1.8, -3.1]} size={[11, 3.6, 7.65]} color="#aaa998" solid shadow />
      <Block at={[-0.75, 3.69, -3.1]} size={[11.5, 0.24, 8.2]} color="#4e5956" shadow />
      <Block at={[-0.75, 1.26, 0.75]} size={[4.3, 2.5, 0.1]} color="#515a59" />
      <Instances limit={14} range={14}>
        <boxGeometry args={[4.14, 0.024, 0.022]} /><meshStandardMaterial color="#717c7b" roughness={0.72} />
        {Array.from({ length: 14 }, (_, index) => <Instance key={index} position={[-0.75, 0.14 + index * 0.17, 0.812]} />)}
      </Instances>
      {[-3.1, 1.6].map((x) => <Block key={x} at={[x, 1.25, 0.78]} size={[0.31, 2.5, 0.14]} color="#d89b46" />)}
      {[3.43, -4.72].map((x) => <group key={x} position-x={x}>
        <Block at={[0, 1.72, 0.786]} size={[1.35, 0.87, 0.14]} color="#d4c4a4" />
        <Block at={[0, 1.72, 0.867]} size={[1.2, 0.72, 0.045]} color="#4c6561" />
        <Block at={[0, 1.72, 0.898]} size={[0.046, 0.72, 0.026]} color="#e3d0ab" />
      </group>)}
      <Sign text="MASKURIR EXPRESS" position={[-0.75, 3.1, 0.81]} width={5.8} height={0.7} />
      <Block at={[-0.75, 0.035, 2.4]} size={[11.1, 0.068, 3.65]} color="#b5af98" />
      <Block at={[depotParcel[0], 0.38, depotParcel[1]]} size={[0.85, 0.76, 0.57]} color="#534c3e" solid />
      {parcel === 'depot' && <Block at={[depotParcel[0], 0.97, depotParcel[1]]} size={[0.43, 0.42, 0.37]} color="#c88c4d" />}
      <group position={[supervisor[0], 0, supervisor[1]]}><Avatar uniform="#4f7165" /></group>
      <group position={[customer[0], 0, customer[1]]} rotation-y={Math.PI}><Avatar uniform="#5681a0" /></group>
      {houses.map((house) => <House key={house.x + ':' + house.z} {...house} />)}
      <Sign text="GRAHA KENANGA" position={[21, 1.32, 10.1]} width={2.3} height={0.43} />
      <Foliage />
    </>
  )
}
