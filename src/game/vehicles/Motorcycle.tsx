import { Sign } from '../world/Sign'

export function Motorcycle({ loaded }: { loaded: boolean }) {
  return (
    <group>
      {[-0.65, 0.65].map((z) => (
        <group key={z} position={[0, 0.28, z]} rotation-z={Math.PI / 2}>
          <mesh castShadow>
            <cylinderGeometry args={[0.28, 0.28, 0.15, 16]} /><meshStandardMaterial color="#252426" />
          </mesh>
          <mesh rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.14, 0.024, 6, 14]} /><meshStandardMaterial color="#9da1a1" metalness={0.6} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.52, 0.05]} castShadow>
        <boxGeometry args={[0.48, 0.32, 1.35]} /><meshStandardMaterial color="#dc7819" roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.77, 0.18]}>
        <boxGeometry args={[0.44, 0.15, 0.65]} /><meshStandardMaterial color="#25282a" />
      </mesh>
      <mesh position={[0, 0.9, -0.55]} rotation-x={-0.24}>
        <boxGeometry args={[0.33, 0.74, 0.27]} /><meshStandardMaterial color="#ff9e19" />
      </mesh>
      <mesh position={[0, 1.22, -0.55]}>
        <boxGeometry args={[0.66, 0.065, 0.1]} /><meshStandardMaterial color="#303132" />
      </mesh>
      <mesh position={[0, 0.96, -0.72]}>
        <boxGeometry args={[0.22, 0.12, 0.05]} /><meshStandardMaterial color="#fff1ac" emissive="#75602c" />
      </mesh>
      <mesh position={[0, 0.99, 0.7]} castShadow>
        <boxGeometry args={[0.56, 0.5, 0.52]} /><meshStandardMaterial color={loaded ? '#ff9e19' : '#b9854e'} />
      </mesh>
      <Sign text="MAS KURIR" position={[0, 1.02, 0.963]} width={0.48} height={0.17} />
    </group>
  )
}
