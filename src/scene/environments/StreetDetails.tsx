import { useFrame, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useRef } from 'react'
import {
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  LatheGeometry,
  SRGBColorSpace,
  Vector2,
  Vector3,
  type MeshBasicMaterial,
  type MeshStandardMaterial,
} from 'three'
import { roadWidth, sidewalkHeight } from './streetBlockoutLayout'
import { storefrontLabels, type StorefrontLabel } from './streetFrontages'

function makePalmCrown() {
  const positions: number[] = []
  const colors: number[] = []
  const greens = ['#4d6543', '#586f46', '#65794a', '#45634b'].map((green) => new Color(green))

  function triangle(a: Vector3, b: Vector3, c: Vector3, green: Color, shade: number) {
    for (const point of [a, b, c]) {
      positions.push(point.x, point.y, point.z)
      colors.push(green.r * shade, green.g * shade, green.b * shade)
    }
  }

  for (let frond = 0; frond < 16; frond++) {
    const azimuth = frond * 2.399963
    const along = new Vector3(Math.cos(azimuth), 0, Math.sin(azimuth))
    const across = new Vector3(-along.z, 0, along.x)
    const reach = 1.95 + (frond % 5) * 0.26
    const rise = 0.78 + (frond % 4) * 0.22
    const drop = 0.33 + (frond % 6) * 0.15
    const green = greens[frond % greens.length]
    const stem = (t: number) => along.clone().multiplyScalar(reach * t)
      .setY(Math.sin(t * Math.PI) * rise - t * t * drop)

    for (let leaf = 0; leaf < 15; leaf++) {
      const t = 0.15 + leaf * 0.051
      const start = stem(t)
      const end = stem(t + 0.06)
      const width = 0.47 * Math.sin(t * Math.PI) ** 0.72

      for (const side of [-1, 1]) {
        const tip = stem(Math.min(1, t + 0.17)).addScaledVector(across, side * width)
        tip.y -= 0.16 + 0.11 * t
        const ridge = start.clone().lerp(tip, 0.49)
        ridge.y += 0.035
        triangle(start, end, ridge, green, 1.13)
        triangle(ridge, end, tip, green, 0.91)
        triangle(start, ridge, tip, green, 0.78)
      }
    }
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return geometry
}

const crown = makePalmCrown()
const trunk = new LatheGeometry([
  new Vector2(0.202, 0),
  ...Array.from({ length: 22 }, (_, ring) => {
    const y = (ring + 1) / 23
    const radius = 0.198 - 0.081 * y
    return [
      new Vector2(radius + 0.003, y - 0.0048),
      new Vector2(radius + 0.014, y - 0.0016),
      new Vector2(radius + 0.007, y + 0.0023),
      new Vector2(radius, y + 0.0054),
    ]
  }).flat(),
  new Vector2(0.116, 1),
], 14)
const palms = [
  { side: 1, z: 17, height: 6.4 },
  { side: -1, z: 18.5, height: 7.6 },
  { side: 1, z: -0.5, height: 7.1 },
  { side: -1, z: -4.2, height: 6.7 },
  { side: 1, z: -16, height: 7.9 },
]

const frondBend = `
  #include <begin_vertex>
  float tip = smoothstep(0.26, 2.65, length(position.xz));
  float phase = modelMatrix[3].z * 0.21 + position.x * 0.39 - position.z * 0.23;
  float swell = sin(windTime * 1.45 + phase) - sin(phase);
  float flutter = sin(windTime * 3.1 + phase * 1.5) - sin(phase * 1.5);
  transformed.x += tip * (0.065 * swell + 0.022 * flutter);
  transformed.y += tip * (0.095 * swell + 0.031 * flutter);
  transformed.z += tip * 0.041 * swell;
`

function Palm({ side, z, height, shadeFronds }: typeof palms[number] & {
  shadeFronds: MeshStandardMaterial['onBeforeCompile']
}) {
  return (
    <group position={[side * (roadWidth / 2 + 0.83), sidewalkHeight, z]}>
      <mesh position={[0, 0.034, 0]}>
        <boxGeometry args={[1.16, 0.068, 1.52]} />
        <meshStandardMaterial color="#54504a" roughness={0.96} />
      </mesh>
      <mesh position={[0, 0.073, 0]}>
        <boxGeometry args={[0.97, 0.021, 1.32]} />
        <meshStandardMaterial color="#36312c" roughness={1} />
      </mesh>
      <group rotation-z={side * 0.055}>
        <mesh geometry={trunk} scale-y={height}>
          <meshStandardMaterial color="#7b7061" roughness={0.96} />
        </mesh>
        <mesh position-y={height - 0.22}>
          <cylinderGeometry args={[0.142, 0.18, 0.78, 12, 1]} />
          <meshStandardMaterial color="#556746" roughness={0.88} />
        </mesh>
        <mesh geometry={crown} position-y={height + 0.1} rotation-y={z * 0.34} scale={0.94 + (height - 6) * 0.062}>
          <meshStandardMaterial vertexColors side={DoubleSide} roughness={0.82} onBeforeCompile={shadeFronds} />
        </mesh>
      </group>
    </group>
  )
}

function StorefrontSign({ position, side, text, width }: StorefrontLabel) {
  const material = useRef<MeshBasicMaterial>(null)
  const invalidate = useThree((state) => state.invalidate)

  useEffect(() => {
    const target = material.current
    const canvas = document.createElement('canvas')
    canvas.width = 384
    canvas.height = 84
    const context = canvas.getContext('2d')
    if (!target || !context) return

    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.font = '600 52px system-ui, sans-serif'
    context.fillStyle = '#eee1d2'
    context.fillText(text, 192, 43, 340)

    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    target.map = texture
    target.visible = true
    target.needsUpdate = true
    invalidate()
    return () => {
      target.map = null
      target.visible = false
      target.needsUpdate = true
      texture.dispose()
    }
  }, [invalidate, text])

  return (
    <mesh position={position} rotation-y={-side * Math.PI / 2}>
      <planeGeometry args={[width * 0.93, 0.49]} />
      <meshBasicMaterial ref={material} transparent depthWrite={false} opacity={0.91} visible={false} />
    </mesh>
  )
}

export function StreetDetails({ reducedMotion }: { reducedMotion: boolean }) {
  const breeze = useRef({ value: 0 })
  const shadeFronds = useCallback<MeshStandardMaterial['onBeforeCompile']>((shader) => {
    shader.uniforms.windTime = breeze.current
    shader.vertexShader = `uniform float windTime;\n${shader.vertexShader.replace('#include <begin_vertex>', frondBend)}`
  }, [])

  useFrame((_, delta) => {
    if (!reducedMotion) breeze.current.value += Math.min(delta, 0.10)
  })

  return (
    <>
      {palms.map((palm) => <Palm key={palm.z} {...palm} shadeFronds={shadeFronds} />)}
      {storefrontLabels.map((label) => <StorefrontSign key={`${label.side}:${label.position[2]}`} {...label} />)}
    </>
  )
}
