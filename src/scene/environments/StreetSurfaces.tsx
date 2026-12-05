import { useThree } from '@react-three/fiber'
import { useCallback, useEffect, useRef } from 'react'
import { RepeatWrapping, SRGBColorSpace, TextureLoader, type MeshStandardMaterial } from 'three'
import asphaltUrl from './assets/asphalt.webp'
import concreteUrl from './assets/concrete-pavement.webp'
import { roadWidth, sidewalkHeight, sidewalkWidth, streetCenterZ, streetLength } from './streetBlockoutLayout'

function Surface({ url, tileSize, width, x, y, color, onSettled }: {
  url: string
  tileSize: number
  width: number
  x: number
  y: number
  color: string
  onSettled: (surfaceX: number) => void
}) {
  const material = useRef<MeshStandardMaterial>(null)
  const invalidate = useThree((state) => state.invalidate)
  const gl = useThree((state) => state.gl)

  useEffect(() => {
    const target = material.current
    let active = true
    function settle() {
      if (!active) return
      onSettled(x)
      invalidate()
    }

    const texture = new TextureLoader().load(url, (loaded) => {
      if (!active || !target) return
      loaded.colorSpace = SRGBColorSpace
      loaded.wrapS = loaded.wrapT = RepeatWrapping
      loaded.repeat.set(width / tileSize, streetLength / tileSize)
      loaded.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
      target.map = loaded
      target.needsUpdate = true
      settle()
    }, undefined, settle)

    return () => {
      active = false
      if (target?.map === texture) {
        target.map = null
        target.needsUpdate = true
      }
      texture.dispose()
    }
  }, [gl, invalidate, onSettled, tileSize, url, width, x])

  return (
    <mesh position={[x, y, streetCenterZ]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[width, streetLength]} />
      <meshStandardMaterial ref={material} color={color} roughness={0.92} />
    </mesh>
  )
}

export function StreetSurfaces({ onSettled }: { onSettled: () => void }) {
  const settled = useRef(new Set<number>())
  const markSettled = useCallback((surfaceX: number) => {
    settled.current.add(surfaceX)
    if (settled.current.size === 3) onSettled()
  }, [onSettled])

  return (
    <>
      <Surface url={asphaltUrl} tileSize={3} width={roadWidth} x={0} y={0.0015} color="#706b72" onSettled={markSettled} />
      {[-1, 1].map((side) => (
        <Surface
          key={side}
          url={concreteUrl}
          tileSize={1.8}
          width={sidewalkWidth - 0.18}
          x={side * (roadWidth / 2 + sidewalkWidth / 2 + 0.09)}
          y={sidewalkHeight + 0.004}
          color="#b7a69c"
          onSettled={markSettled}
        />
      ))}
    </>
  )
}
