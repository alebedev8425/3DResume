import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { MathUtils, Vector3 } from 'three'
import type { SceneInputs } from './sceneInputs'

export type CameraRoute = (progress: number, position: Vector3, lookTarget: Vector3) => void

interface GlideCameraProps {
  journey: SceneInputs['journey']
  reducedMotion: SceneInputs['reducedMotion']
  sampleRoute: CameraRoute
}

export function GlideCamera({ journey, reducedMotion, sampleRoute }: GlideCameraProps) {
  const progress = useRef<number | null>(null)
  const lookTarget = useRef(new Vector3())

  useFrame(({ camera }, delta) => {
    const target = journey.current.progress
    let next = progress.current ?? (reducedMotion ? 0 : target)

    if (!reducedMotion) {
      next = MathUtils.damp(next, target, 7.5, Math.min(delta, 0.1))
      if (Math.abs(next - target) < 0.00005) next = target
    }

    progress.current = next
    sampleRoute(next, camera.position, lookTarget.current)
    camera.lookAt(lookTarget.current)
  })

  return null
}
