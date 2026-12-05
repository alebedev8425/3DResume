import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import {
  BackSide,
  Color,
  MathUtils,
  Vector3,
  type DirectionalLight,
  type Fog,
  type HemisphereLight,
  type MeshBasicMaterial,
  type MeshStandardMaterial,
  type PointLight,
  type ShaderMaterial,
} from 'three'
import type { SceneInputs } from '../sceneInputs'
import { storefrontLights } from './streetBlockoutGeometry'

const sunset = {
  fog: new Color('#b38399'),
  haze: new Color('#cb91a2'),
  zenith: new Color('#63628f'),
  skyLight: new Color('#fff0e9'),
  groundLight: new Color('#926e79'),
  keyLight: new Color('#ffbc8a'),
}

const night = {
  fog: new Color('#31254d'),
  haze: new Color('#573974'),
  zenith: new Color('#141937'),
  skyLight: new Color('#afbcff'),
  groundLight: new Color('#914880'),
  keyLight: new Color('#92c2ff'),
}

const windowLight = new Color('#ffbd88')
const sunsetGlow = new Color('#ffbc85')
const sunCore = new Color('#fff5d6')
// This sightline runs through the gap between the two central skyline towers.
const sunDirection = new Vector3(-0.021, 0.135, -1).normalize()
const sunPosition = sunDirection.clone().multiplyScalar(62)
const nightKeyPosition = new Vector3(-19, 27, -12)
const sunsetBounce = new Color('#ffb18a')
const nightAccent = new Color('#ff4cbb')
const sunsetBouncePosition = new Vector3(-18, 12, -5)
const nightAccentPosition = new Vector3(12, 8, 11)

const skyVertex = `
  varying vec3 vDirection;
  varying vec3 vSunRay;
  void main() {
    vDirection = position;
    vSunRay = (modelMatrix * vec4(position, 1.0)).xyz - cameraPosition;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const skyFragment = `
  uniform vec3 sunsetHaze;
  uniform vec3 sunsetZenith;
  uniform vec3 sunsetGlow;
  uniform vec3 sunDirection;
  uniform vec3 sunCore;
  uniform vec3 nightHaze;
  uniform vec3 nightZenith;
  uniform float nightMix;
  varying vec3 vDirection;
  varying vec3 vSunRay;

  void main() {
    vec3 direction = normalize(vDirection);
    float altitude = max(0.0, direction.y);
    float skyHeight = smoothstep(0.02, 0.73, altitude);
    vec3 dusk = mix(sunsetHaze, sunsetZenith, skyHeight);
    vec3 darkness = mix(nightHaze, nightZenith, skyHeight);
    float alignment = dot(normalize(vSunRay), sunDirection);
    float warmth = pow(max(0.0, alignment), 15.0);
    float distanceToSun = sqrt(max(0.0, 2.0 * (1.0 - alignment)));
    float halo = exp(-distanceToSun * 25.0) * 0.25 + exp(-distanceToSun * 77.0) * 0.23;
    dusk = mix(dusk, sunsetGlow, warmth * (1.0 - altitude) * 0.50 + halo);
    float edge = max(0.0003, fwidth(distanceToSun) * 0.64);
    float disc = 1.0 - smoothstep(0.0075 - edge, 0.0075 + edge, distanceToSun);
    dusk = mix(dusk, sunCore, disc);
    gl_FragColor = vec4(mix(dusk, darkness, nightMix), 1.0);
    #include <colorspace_fragment>
  }
`

interface StreetLightingProps extends Pick<SceneInputs, 'lighting' | 'reducedMotion'> {
  windowMaterial: RefObject<MeshStandardMaterial | null>
  neonMaterial: RefObject<MeshBasicMaterial | null>
  glowStrength: { value: number }
}

export function StreetLighting({
  lighting,
  reducedMotion,
  windowMaterial,
  neonMaterial,
  glowStrength,
}: StreetLightingProps) {
  const target = lighting === 'night' ? 1 : 0
  const mix = useRef(target)
  const appliedMix = useRef<number | null>(null)
  const fog = useRef<Fog>(null)
  const sky = useRef<ShaderMaterial>(null)
  const ambient = useRef<HemisphereLight>(null)
  const key = useRef<DirectionalLight>(null)
  const accent = useRef<DirectionalLight>(null)
  const fixtures = useRef<(PointLight | null)[]>([])
  const invalidate = useThree((state) => state.invalidate)
  const skyUniforms = useMemo(() => ({
    sunsetHaze: { value: sunset.haze },
    sunsetZenith: { value: sunset.zenith },
    sunsetGlow: { value: sunsetGlow },
    sunDirection: { value: sunDirection },
    sunCore: { value: sunCore },
    nightHaze: { value: night.haze },
    nightZenith: { value: night.zenith },
    nightMix: { value: 0 },
  }), [])

  useLayoutEffect(() => {
    invalidate()
  }, [invalidate, lighting, reducedMotion])

  useFrame((_, delta) => {
    let amount = reducedMotion ? target : MathUtils.damp(mix.current, target, 4.8, Math.min(delta, 0.075))
    if (Math.abs(amount - target) < 0.001) amount = target
    mix.current = amount
    if (amount === appliedMix.current) return
    appliedMix.current = amount

    if (sky.current) sky.current.uniforms.nightMix.value = amount
    glowStrength.value = MathUtils.lerp(0.025, 0.88, amount)
    fog.current?.color.lerpColors(sunset.fog, night.fog, amount)
    if (fog.current) {
      fog.current.near = MathUtils.lerp(38, 37, amount)
      fog.current.far = MathUtils.lerp(245, 225, amount)
    }
    if (ambient.current) {
      ambient.current.color.lerpColors(sunset.skyLight, night.skyLight, amount)
      ambient.current.groundColor.lerpColors(sunset.groundLight, night.groundLight, amount)
      ambient.current.intensity = MathUtils.lerp(1.88, 1.07, amount)
    }
    if (key.current) {
      key.current.color.lerpColors(sunset.keyLight, night.keyLight, amount)
      key.current.position.lerpVectors(sunPosition, nightKeyPosition, amount)
      key.current.intensity = MathUtils.lerp(2.35, 0.94, amount)
    }
    if (accent.current) {
      accent.current.color.lerpColors(sunsetBounce, nightAccent, amount)
      accent.current.position.lerpVectors(sunsetBouncePosition, nightAccentPosition, amount)
      accent.current.intensity = MathUtils.lerp(0.96, 0.65, amount)
    }
    for (const fixture of fixtures.current) {
      if (fixture) fixture.intensity = MathUtils.lerp(1.15, 39, amount)
    }
    if (windowMaterial.current) {
      windowMaterial.current.emissive.copy(windowLight)
      windowMaterial.current.emissiveIntensity = MathUtils.lerp(0.012, 0.61, amount)
    }
    neonMaterial.current?.color.setScalar(MathUtils.lerp(0.19, 1.55, amount))
  })

  return (
    <>
      <color attach="background" args={[sunset.fog]} />
      <fog ref={fog} attach="fog" args={[sunset.fog, 38, 245]} />
      <mesh position={[0, 0, -55]} renderOrder={-1}>
        <sphereGeometry args={[315, 48, 24]} />
        <shaderMaterial
          ref={sky}
          side={BackSide}
          depthWrite={false}
          toneMapped={false}
          uniforms={skyUniforms}
          vertexShader={skyVertex}
          fragmentShader={skyFragment}
        />
      </mesh>
      <hemisphereLight ref={ambient} args={[sunset.skyLight, sunset.groundLight, 1.88]} />
      <directionalLight ref={key} color={sunset.keyLight} position={sunPosition} intensity={2.35} />
      <directionalLight ref={accent} color={sunsetBounce} position={sunsetBouncePosition} intensity={0.96} />
      {storefrontLights.map(({ position, color }, index) => (
        <pointLight key={index} ref={(light) => { fixtures.current[index] = light }} position={position} color={color} distance={10} />
      ))}
    </>
  )
}
