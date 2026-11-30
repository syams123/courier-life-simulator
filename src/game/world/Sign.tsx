import { useEffect, useState } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'

function signTexture(text: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 128
  const context = canvas.getContext('2d')
  if (context) {
    context.fillStyle = '#ff9e19'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.fillStyle = '#1b1e1b'
    context.font = 'bold 62px sans-serif'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.fillText(text, 256, 68, 474)
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

export function Sign({ text, position, width, height }: { text: string; position: [number, number, number]; width: number; height: number }) {
  const [texture] = useState(() => signTexture(text))
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <mesh position={position}>
      <planeGeometry args={[width, height]} /><meshBasicMaterial map={texture} />
    </mesh>
  )
}
