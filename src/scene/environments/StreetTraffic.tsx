import { useFrame } from '@react-three/fiber'
import { useCallback, useLayoutEffect, useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  Color,
  MathUtils,
  type Group,
  type MeshBasicMaterial,
  type MeshPhysicalMaterial,
  type ShaderMaterial,
} from 'three'
import { roadWidth, streetCenterZ, streetLength } from './streetBlockoutLayout'
import { axlePositions, supercarShapes, supercarWheel, wheelRadius } from './supercarGeometry'

const laneOffset = roadWidth * 0.28
const nearEnd = streetCenterZ + streetLength / 2 - 3
const farEnd = streetCenterZ - streetLength / 2 + 3
const travelDistance = nearEnd - farEnd

const traffic = [
  { lane: 1, startZ: 16, paint: '#db3153', shape: 0 },
  { lane: 1, startZ: -88, paint: '#b7cadc', shape: 2 },
  { lane: 1, startZ: -192, paint: '#603fb1', shape: 1 },
  { lane: -1, startZ: 7, paint: '#248bc4', shape: 1 },
  { lane: -1, startZ: -97, paint: '#df9c46', shape: 2 },
  { lane: -1, startZ: -201, paint: '#3b927a', shape: 0 },
] as const

const wheels = [-1, 1].flatMap((side) => axlePositions.map((z) => ({
  side,
  z,
  x: side * (z > 0 ? 0.94 : 0.913),
})))

const lightVertex = `
  varying vec2 surfaceUv;
  varying float depth;
  void main() {
    surfaceUv = uv;
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    depth = -viewPosition.z;
    gl_Position = projectionMatrix * viewPosition;
  }
`

const lightFragment = `
  uniform vec3 tint;
  uniform float nightStrength;
  uniform float width;
  uniform float rear;
  varying vec2 surfaceUv;
  varying float depth;

  void main() {
    float distanceAlong = mix(surfaceUv.y, 1.0 - surfaceUv.y, rear);
    float lateral = (surfaceUv.x - 0.5) * width;
    float spacing = mix(0.64, 0.90, distanceAlong);
    float spread = mix(0.19, mix(1.43, 0.72, rear), distanceAlong);
    vec2 beams = (lateral + vec2(-spacing, spacing)) / spread;
    float light = dot(exp(-beams * beams * 2.0), vec2(1.0));
    light *= smoothstep(0.0, 0.13, distanceAlong) * (1.0 - smoothstep(0.2, 1.0, distanceAlong));
    light *= 1.0 - smoothstep(width * 0.39, width * 0.5, abs(lateral));
    light *= 1.0 - smoothstep(35.0, 115.0, depth);
    gl_FragColor = vec4(tint, light * nightStrength * mix(0.91, 0.55, rear));
    #include <colorspace_fragment>
  }
`

const shadowFragment = `
  varying vec2 surfaceUv;
  varying float depth;
  void main() {
    vec2 edge = abs(surfaceUv - 0.5) * 2.0;
    float contact = (1.0 - smoothstep(0.52, 1.0, edge.x)) * (1.0 - smoothstep(0.52, 1.0, edge.y));
    gl_FragColor = vec4(0.037, 0.023, 0.040, contact * 0.57 * (1.0 - smoothstep(58.0, 130.0, depth)));
    #include <colorspace_fragment>
  }
`

const paintReflection = `
  vec3 reflection = transformDirectionByInverseViewMatrix(reflect(-normalize(vViewPosition), normal), viewMatrix);
  float skyFacing = smoothstep(-0.28, 0.66, reflection.y);
  float horizon = exp(-abs(reflection.y - 0.12) * 6.0);
  vec3 sunsetTint = mix(vec3(0.29, 0.18, 0.24), vec3(0.37, 0.37, 0.59), skyFacing);
  vec3 nightTint = mix(vec3(0.22, 0.075, 0.18), vec3(0.14, 0.22, 0.39), skyFacing);
  vec3 skyReflection = mix(sunsetTint, nightTint, clamp(nightStrength * 1.14, 0.0, 1.0));
  float rim = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.5);
  outgoingLight += skyReflection * (0.18 * skyFacing + (0.22 + 0.28 * horizon) * rim);
  #include <opaque_fragment>
`

type LightLevel = { value: number }

function LightSpill({ rear = false, nightStrength }: { rear?: boolean; nightStrength: LightLevel }) {
  const material = useRef<ShaderMaterial>(null)
  const width = rear ? 3.3 : 5.7
  const length = rear ? 4.2 : 18
  const z = (rear ? 1 : -1) * (2.18 + length / 2)
  const uniforms = useMemo(() => ({
    tint: { value: new Color(rear ? '#ff263d' : '#c5d9ff') },
    nightStrength: { value: 0 },
    rear: { value: Number(rear) },
    width: { value: width },
  }), [rear, width])

  useLayoutEffect(() => {
    // R3F copies uniform props, so link the live value on the material itself.
    if (material.current) material.current.uniforms.nightStrength = nightStrength
  }, [nightStrength, uniforms])

  return (
    <mesh position={[0, 0.024, z]} rotation-x={-Math.PI / 2} renderOrder={3}>
      <planeGeometry args={[width, length]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={lightVertex}
        fragmentShader={lightFragment}
        transparent
        blending={AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  )
}

type SupercarProps = (typeof traffic)[number] & { reducedMotion: boolean; nightStrength: LightLevel }

function Supercar({ lane, startZ, paint, shape, reducedMotion, nightStrength }: SupercarProps) {
  const car = useRef<Group>(null)
  const rollingWheels = useRef<(Group | null)[]>([])
  const headlights = useRef<MeshBasicMaterial>(null)
  const taillights = useRef<MeshBasicMaterial>(null)
  const travel = useRef(0)
  const carShape = supercarShapes[shape]
  const shadePaint = useCallback<MeshPhysicalMaterial['onBeforeCompile']>((shader) => {
    shader.uniforms.nightStrength = nightStrength
    shader.fragmentShader = `uniform float nightStrength;\n${shader.fragmentShader.replace('#include <opaque_fragment>', paintReflection)}`
  }, [nightStrength])

  useFrame(({ camera }, delta) => {
    const night = nightStrength.value
    headlights.current?.color.setRGB(0.66 + night * 0.60, 0.79 + night * 0.66, 0.97 + night * 0.83)
    taillights.current?.color.setRGB(0.61 + night * 0.89, 0.009 + night * 0.015, 0.031 + night * 0.046)

    if (reducedMotion || !car.current) return
    // Same speed within each lane preserves spacing when cars loop at the ends.
    const speed = lane === 1 ? 9.1 : 10.5
    travel.current += speed * Math.min(delta, 0.10)
    const z = farEnd + MathUtils.euclideanModulo(startZ - farEnd - lane * travel.current, travelDistance)
    car.current.position.z = z
    // The sidewalk camera faces down the street. The margin includes the reach of the lights.
    car.current.visible = z > camera.position.z - 159 && z < camera.position.z + 25
    for (const wheel of rollingWheels.current) {
      if (wheel) wheel.rotation.x = -(travel.current / wheelRadius) % (Math.PI * 2)
    }
  })

  return (
    <group ref={car} name="street-supercar" position={[lane * laneOffset, 0, startZ]} rotation-y={lane === 1 ? 0 : Math.PI}>
      <mesh geometry={carShape.body}>
        <meshPhysicalMaterial color={paint} roughness={0.27} metalness={0.39} clearcoat={0.8} clearcoatRoughness={0.19} onBeforeCompile={shadePaint} />
      </mesh>
      <mesh geometry={carShape.glass}>
        <meshPhysicalMaterial color="#202d3b" roughness={0.23} metalness={0.25} clearcoat={1} clearcoatRoughness={0.12} onBeforeCompile={shadePaint} />
      </mesh>
      <mesh geometry={carShape.trim}>
        <meshStandardMaterial color="#171b20" roughness={0.64} metalness={0.17} />
      </mesh>
      <mesh geometry={carShape.brightwork}>
        <meshStandardMaterial color="#8c9ba4" roughness={0.25} metalness={0.65} />
      </mesh>
      <mesh geometry={carShape.lamps}>
        <meshBasicMaterial ref={headlights} toneMapped={false} />
      </mesh>
      <mesh geometry={carShape.tails}>
        <meshBasicMaterial ref={taillights} color="#fd2a48" toneMapped={false} />
      </mesh>
      {wheels.map(({ side, x, z }, index) => (
        <group key={`${side}:${z}`} position={[x, wheelRadius + 0.002, z]}>
          <group ref={(wheel) => { rollingWheels.current[index] = wheel }}>
            <group rotation-y={side === 1 ? 0 : Math.PI}>
              <mesh geometry={supercarWheel.tire}>
                <meshStandardMaterial color="#17171c" roughness={0.92} />
              </mesh>
              <mesh geometry={supercarWheel.rimBase}>
                <meshStandardMaterial color="#333842" roughness={0.52} metalness={0.43} />
              </mesh>
              <mesh geometry={supercarWheel.spokes}>
                <meshStandardMaterial color="#a3a9b1" roughness={0.28} metalness={0.61} />
              </mesh>
            </group>
          </group>
        </group>
      ))}
      <mesh position-y={0.016} rotation-x={-Math.PI / 2} renderOrder={2}>
        <planeGeometry args={[3.12, 5.4]} />
        <shaderMaterial vertexShader={lightVertex} fragmentShader={shadowFragment} transparent depthWrite={false} />
      </mesh>
      <LightSpill nightStrength={nightStrength} />
      <LightSpill nightStrength={nightStrength} rear />
    </group>
  )
}

export function StreetTraffic({ reducedMotion, nightStrength }: { reducedMotion: boolean; nightStrength: LightLevel }) {
  return (
    <>
      {traffic.map((vehicle) => (
        <Supercar key={vehicle.paint} {...vehicle} reducedMotion={reducedMotion} nightStrength={nightStrength} />
      ))}
    </>
  )
}
