import { CatmullRomCurve3, Vector3 } from 'three'
import { GlideCamera, type CameraRoute } from '../GlideCamera'
import type { SceneInputs } from '../sceneInputs'

const eyeHeight = 1.65
const sky = '#2a1b2c'
const route = new CatmullRomCurve3([
  new Vector3(0, eyeHeight, 12),
  new Vector3(0.3, eyeHeight, 2),
  new Vector3(2.6, eyeHeight, -13),
  new Vector3(3.2, eyeHeight, -26),
  new Vector3(1.5, eyeHeight, -41),
  new Vector3(-1, eyeHeight, -53),
  new Vector3(-1.5, eyeHeight, -64),
])

const sampleRoute: CameraRoute = (progress, position, lookTarget) => {
  route.getPointAt(progress, position)
  route.getTangentAt(progress, lookTarget).multiplyScalar(6).add(position)
  lookTarget.y -= 0.3
}

const markers = Array.from({ length: 19 }, (_, index) => {
  const progress = (index + 0.75) / 19
  const { x, z } = route.getPointAt(progress)
  const tangent = route.getTangentAt(progress)
  return {
    x,
    z,
    angle: Math.atan2(tangent.x, tangent.z),
    color: index % 3 === 1 ? '#b787a3' : '#d9947f',
    height: index % 3 === 0 ? 3.8 : 2.8,
  }
})

export function DiagnosticEnvironment({ journey, reducedMotion }: SceneInputs) {
  return (
    <>
      <GlideCamera journey={journey} reducedMotion={reducedMotion} sampleRoute={sampleRoute} />
      <color attach="background" args={[sky]} />
      <fog attach="fog" args={[sky, 12, 43]} />
      <hemisphereLight color="#ffebf5" groundColor="#50364e" intensity={1.45} />
      <directionalLight color="#ffb48d" position={[8, 7, -12]} intensity={2.1} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -28]}>
        <planeGeometry args={[130, 150]} />
        <meshStandardMaterial color="#302034" roughness={1} />
      </mesh>
      <gridHelper args={[110, 55, '#715161', '#52374e']} position={[0, 0.01, -28]} />

      {markers.map(({ x, z, angle, color, height }, index) => (
        <group key={index} position={[x, 0, z]} rotation={[0, angle, 0]}>
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.07, 0.025, 1.1]} />
            <meshBasicMaterial color="#72586c" />
          </mesh>
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 3.4, 0, 0]}>
              <mesh position={[0, height / 2, 0]}>
                <boxGeometry args={[0.65, height, 0.8]} />
                <meshStandardMaterial color="#67475d" roughness={0.85} />
              </mesh>
              <mesh position={[side * -0.333, height * 0.55, 0]}>
                <boxGeometry args={[0.025, height * 0.62, 0.045]} />
                <meshBasicMaterial color={color} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </>
  )
}
