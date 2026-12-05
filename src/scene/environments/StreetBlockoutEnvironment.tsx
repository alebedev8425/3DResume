import { useCallback, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import {
  AdditiveBlending,
  DoubleSide,
  Matrix4,
  PlaneGeometry,
  UniformsLib,
  UniformsUtils,
  Vector3,
  type BufferGeometry,
  type InstancedMesh,
  type MeshBasicMaterial,
  type MeshStandardMaterial,
  type ShaderMaterial,
} from 'three'
import { GlideCamera } from '../GlideCamera'
import type { SceneInputs } from '../sceneInputs'
import { StreetDetails } from './StreetDetails'
import { StreetLighting } from './StreetLighting'
import { StreetSurfaces } from './StreetSurfaces'
import { StreetTraffic } from './StreetTraffic'
import { streetGeometry, type StreetInstance } from './streetBlockoutGeometry'
import { sampleSidewalkRoute } from './streetBlockoutLayout'
import { windowInteriorFragment, windowInteriorVertex } from './windowInteriorShaders'

const wallPlane = new PlaneGeometry(1, 1).rotateY(Math.PI / 2)
const pavementPlane = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
const windowPlane = new PlaneGeometry(1, 1)

const glassReflection = `
  // Tint the grazing reflection with the sky while keeping the glazing opaque.
  vec3 reflectedRay = transformDirectionByInverseViewMatrix(reflect(-normalize(vViewPosition), normal), viewMatrix);
  float altitude = reflectedRay.y;
  float skyExposure = smoothstep(-0.02, 0.60, altitude);
  float streetExposure = smoothstep(-0.47, 0.12, altitude);
  float evening = clamp(reflectionNight * 1.14, 0.0, 1.0);
  vec3 horizon = mix(vec3(0.55, 0.25, 0.20), vec3(0.09, 0.047, 0.15), evening);
  vec3 upperSky = mix(vec3(0.24, 0.27, 0.48), vec3(0.027, 0.043, 0.12), evening);
  vec3 skyReflection = mix(horizon, upperSky, skyExposure);
  vec3 cityReflection = skyReflection * streetExposure;
  float grazing = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0);
  outgoingLight += cityReflection * (0.18 + 0.56 * grazing);
  #include <opaque_fragment>
`

function InstanceBatch({ instances, children, geometry, renderOrder = 0 }: {
  instances: readonly StreetInstance[]
  children: ReactNode
  geometry?: BufferGeometry
  renderOrder?: number
}) {
  const meshRef = useRef<InstancedMesh>(null)

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return

    const transform = new Matrix4()
    const scale = new Vector3()
    instances.forEach(({ position, size, color, rotationY }, index) => {
      if (rotationY === undefined) transform.makeScale(...size)
      else transform.makeRotationY(rotationY).scale(scale.set(...size))
      transform.setPosition(...position)
      mesh.setMatrixAt(index, transform)
      mesh.setColorAt(index, color)
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [instances])

  return (
    <instancedMesh ref={meshRef} args={[geometry, undefined, instances.length]} renderOrder={renderOrder}>
      {!geometry && <boxGeometry args={[1, 1, 1]} />}
      {children}
    </instancedMesh>
  )
}

function WindowInteriors({ nightStrength }: { nightStrength: { value: number } }) {
  const material = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(() => UniformsUtils.merge([UniformsLib.fog, { nightStrength: { value: 0 } }]), [])

  useLayoutEffect(() => {
    if (material.current) material.current.uniforms.nightStrength = nightStrength
  }, [nightStrength])

  return (
    <InstanceBatch instances={streetGeometry.windowInteriors} geometry={windowPlane}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={windowInteriorVertex}
        fragmentShader={windowInteriorFragment}
        transparent
        depthWrite={false}
        fog
      />
    </InstanceBatch>
  )
}

const glowVertex = `
  varying vec2 vPanel;
  varying vec3 vTint;
  varying float vDepth;
  void main() {
    vPanel = uv * 2.0 - 1.0;
    #ifdef USE_INSTANCING_COLOR
      vTint = instanceColor;
    #else
      vTint = vec3(1.0);
    #endif
    vec4 viewPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
    vDepth = -viewPosition.z;
    gl_Position = projectionMatrix * viewPosition;
  }
`

const glowFragment = `
  uniform float strength;
  uniform float gain;
  varying vec2 vPanel;
  varying vec3 vTint;
  varying float vDepth;

  void main() {
    vec2 d = abs(vPanel);
    float fade = (1.0 - smoothstep(0.32, 1.0, d.x)) * (1.0 - smoothstep(0.23, 1.0, d.y));
    float halo = exp(-dot(d, d) * 2.8) * fade;
    halo *= 1.0 - smoothstep(33.0, 112.0, vDepth);
    gl_FragColor = vec4(vTint, halo * strength * gain);
    #include <colorspace_fragment>
  }
`

function NeonGlow({ instances, geometry, uniforms }: {
  instances: readonly StreetInstance[]
  geometry: BufferGeometry
  uniforms: { strength: { value: number }; gain: { value: number } }
}) {
  const material = useRef<ShaderMaterial>(null)

  useLayoutEffect(() => {
    if (material.current) material.current.uniforms.strength = uniforms.strength
  }, [uniforms])

  return (
    <InstanceBatch instances={instances} geometry={geometry} renderOrder={1}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={glowVertex}
        fragmentShader={glowFragment}
        blending={AdditiveBlending}
        side={DoubleSide}
        depthWrite={false}
        toneMapped={false}
        transparent
      />
    </InstanceBatch>
  )
}

export function StreetBlockoutEnvironment({ journey, lighting, reducedMotion, animateStreet, onSurfacesSettled }: SceneInputs & {
  animateStreet: boolean
  onSurfacesSettled: () => void
}) {
  const windowMaterial = useRef<MeshStandardMaterial>(null)
  const neonMaterial = useRef<MeshBasicMaterial>(null)
  const glow = useMemo(() => {
    const strength = { value: 0 }
    return {
      strength,
      walls: { strength, gain: { value: 0.72 } },
      pavement: { strength, gain: { value: 0.6 } },
    }
  }, [])
  const shadeGlass = useCallback<MeshStandardMaterial['onBeforeCompile']>((shader) => {
    shader.uniforms.reflectionNight = glow.strength
    shader.fragmentShader = `uniform float reflectionNight;\n${shader.fragmentShader.replace('#include <opaque_fragment>', glassReflection)}`
  }, [glow])

  return (
    <>
      <GlideCamera journey={journey} reducedMotion={reducedMotion} sampleRoute={sampleSidewalkRoute} />
      <StreetLighting
        lighting={lighting}
        reducedMotion={reducedMotion}
        windowMaterial={windowMaterial}
        neonMaterial={neonMaterial}
        glowStrength={glow.strength}
      />
      <StreetSurfaces onSettled={onSurfacesSettled} />
      <InstanceBatch instances={streetGeometry.structures}>
        <meshStandardMaterial roughness={0.88} metalness={0.02} />
      </InstanceBatch>
      <InstanceBatch instances={streetGeometry.glazing}>
        <meshStandardMaterial roughness={0.32} metalness={0.18} onBeforeCompile={shadeGlass} />
      </InstanceBatch>
      <InstanceBatch instances={streetGeometry.warmWindows}>
        <meshStandardMaterial ref={windowMaterial} roughness={0.42} metalness={0.1} />
      </InstanceBatch>
      <WindowInteriors nightStrength={glow.strength} />
      <InstanceBatch instances={streetGeometry.neon}>
        <meshBasicMaterial ref={neonMaterial} toneMapped={false} />
      </InstanceBatch>
      <NeonGlow instances={streetGeometry.wallHalos} geometry={wallPlane} uniforms={glow.walls} />
      <NeonGlow instances={streetGeometry.pavementHalos} geometry={pavementPlane} uniforms={glow.pavement} />
      <StreetDetails reducedMotion={reducedMotion || !animateStreet} />
      <StreetTraffic reducedMotion={reducedMotion || !animateStreet} nightStrength={glow.strength} />
    </>
  )
}
