import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react'
import { StreetBlockoutEnvironment } from './environments/StreetBlockoutEnvironment'
import type { SceneInputs } from './sceneInputs'

interface SceneRevealProps {
  surfacesSettled: RefObject<boolean>
  onReadyChange: (ready: boolean) => void
}

function SceneReveal({ surfacesSettled, onReadyChange }: SceneRevealProps) {
  const gl = useThree((state) => state.gl)
  const invalidate = useThree((state) => state.invalidate)
  const contextLost = useRef(false)
  const revealed = useRef(false)
  const waitExpired = useRef(false)
  const revealFrame = useRef<number | null>(null)

  useLayoutEffect(() => {
    const canvas = gl.domElement
    const timer = window.setTimeout(() => {
      waitExpired.current = true
      invalidate()
    }, 1350)

    function cancelReveal() {
      if (revealFrame.current === null) return
      window.cancelAnimationFrame(revealFrame.current)
      revealFrame.current = null
    }

    function handleLoss(event: Event) {
      event.preventDefault()
      contextLost.current = true
      revealed.current = false
      cancelReveal()
      onReadyChange(false)
    }

    function handleRestore() {
      contextLost.current = false
      invalidate()
    }

    canvas.addEventListener('webglcontextlost', handleLoss)
    canvas.addEventListener('webglcontextrestored', handleRestore)
    return () => {
      window.clearTimeout(timer)
      cancelReveal()
      canvas.removeEventListener('webglcontextlost', handleLoss)
      canvas.removeEventListener('webglcontextrestored', handleRestore)
    }
  }, [gl, invalidate, onReadyChange])

  useFrame(() => {
    if (contextLost.current || revealed.current || revealFrame.current !== null) return
    if (!surfacesSettled.current && !waitExpired.current) return

    // The renderer draws after useFrame. Reveal on the following browser frame.
    revealFrame.current = window.requestAnimationFrame(() => {
      revealFrame.current = null
      if (gl.getContext().isContextLost()) return
      revealed.current = true
      onReadyChange(true)
    })
  })

  return null
}

export default function SceneCanvas({ ready, onReadyChange, ...inputs }: SceneInputs & {
  ready: boolean
  onReadyChange: (ready: boolean) => void
}) {
  const surfacesSettled = useRef(false)
  const onSurfacesSettled = useCallback(() => { surfacesSettled.current = true }, [])

  return (
    <div className="scene-backdrop" aria-hidden="true" data-ready={ready}>
      <Canvas
        camera={{ fov: 69, near: 0.08, far: 430 }}
        dpr={[1, 1.5]}
        frameloop={inputs.reducedMotion ? 'demand' : 'always'}
        resize={{ scroll: false }}
      >
        <StreetBlockoutEnvironment {...inputs} animateStreet={ready} onSurfacesSettled={onSurfacesSettled} />
        <SceneReveal surfacesSettled={surfacesSettled} onReadyChange={onReadyChange} />
      </Canvas>
    </div>
  )
}
