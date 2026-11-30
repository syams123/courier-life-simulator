import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

export function groundTexture(fill: string, size = 128) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (context) {
    context.fillStyle = fill
    context.fillRect(0, 0, size, size)
    const pixels = context.getImageData(0, 0, size, size)
    let seed = 47
    for (let index = 0; index < pixels.data.length; index += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      const noise = (seed >>> 27) - 15
      for (let channel = 0; channel < 3; channel++) {
        const offset = index + channel
        pixels.data[offset] = (pixels.data[offset] ?? 0) + noise
      }
    }
    context.putImageData(pixels, 0, 0)
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.anisotropy = 4
  return texture
}
