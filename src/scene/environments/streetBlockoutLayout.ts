import { CatmullRomCurve3, Vector3 } from 'three'
import type { CameraRoute } from '../GlideCamera'

export const roadWidth = 14.4
export const sidewalkWidth = 4.9
export const sidewalkHeight = 0.16
export const buildingLine = roadWidth / 2 + sidewalkWidth
const southEnd = 64
const northEnd = -253
export const streetLength = southEnd - northEnd
export const streetCenterZ = (southEnd + northEnd) / 2

const eyeHeight = sidewalkHeight + 1.65
const sidewalkRoute = new CatmullRomCurve3([
  new Vector3(9.15, eyeHeight, 27),
  new Vector3(9.35, eyeHeight, 10),
  new Vector3(9.1, eyeHeight, -11),
  new Vector3(9.75, eyeHeight, -32),
  new Vector3(9.45, eyeHeight, -53),
  new Vector3(9.55, eyeHeight, -75),
])

export const sampleSidewalkRoute: CameraRoute = (progress, position, lookTarget) => {
  sidewalkRoute.getPointAt(progress, position)
  sidewalkRoute.getTangentAt(progress, lookTarget).multiplyScalar(12).add(position)
  // Keep a pedestrian viewpoint and let the gaze lift toward the skyline.
  lookTarget.x -= 2.7 + Math.sin(progress * Math.PI) * 1.45
  lookTarget.y += 3.05 + Math.sin(progress * Math.PI) * 0.7
}

type Facade = 'glass' | 'balconies' | 'ribs'

interface TowerSpec {
  frontage: number
  depth: number
  height: number
  podium: number
  setback: number
  crown: number
  facade: Facade
  trim: string
  glass: string
}

export interface StreetTower extends TowerSpec {
  side: -1 | 1
  z: number
}

function makeRow(side: StreetTower['side'], startingZ: number, specs: readonly TowerSpec[]): StreetTower[] {
  let edge = startingZ
  return specs.map((spec) => {
    const z = edge - spec.frontage / 2
    edge -= spec.frontage + 4
    return { ...spec, side, z }
  })
}

export const streetTowers = [
  ...makeRow(1, 36, [
    { frontage: 25, depth: 22, height: 72, podium: 9, setback: 4.5, crown: 6, facade: 'balconies', trim: '#c8b6ad', glass: '#537989' },
    { frontage: 22, depth: 21, height: 105, podium: 11, setback: 3.2, crown: 10, facade: 'glass', trim: '#6f8295', glass: '#416c8d' },
    { frontage: 23, depth: 19, height: 86, podium: 8.5, setback: 4.4, crown: 6, facade: 'ribs', trim: '#cdafa3', glass: '#536f89' },
    { frontage: 25, depth: 23, height: 128, podium: 12, setback: 2.8, crown: 11, facade: 'glass', trim: '#697b8b', glass: '#477b8f' },
    { frontage: 20, depth: 22, height: 64, podium: 8, setback: 3.9, crown: 5, facade: 'balconies', trim: '#ccbaa7', glass: '#477d83' },
    { frontage: 25, depth: 24, height: 116, podium: 11, setback: 3.4, crown: 9, facade: 'ribs', trim: '#a2a2b1', glass: '#536f97' },
    { frontage: 22, depth: 20, height: 93, podium: 9, setback: 4, crown: 7, facade: 'glass', trim: '#7c8998', glass: '#537594' },
  ]),
  ...makeRow(-1, 37, [
    { frontage: 24, depth: 22, height: 74, podium: 8.5, setback: 5.8, crown: 6, facade: 'ribs', trim: '#c5b4af', glass: '#556e8a' },
    { frontage: 22, depth: 20, height: 66, podium: 7, setback: 4.7, crown: 5, facade: 'balconies', trim: '#d1bcb2', glass: '#548592' },
    { frontage: 24, depth: 19, height: 100, podium: 10, setback: 3.5, crown: 10, facade: 'glass', trim: '#72879d', glass: '#4a7696' },
    { frontage: 23, depth: 23, height: 89, podium: 9, setback: 5, crown: 7, facade: 'ribs', trim: '#bb9e9f', glass: '#5a718f' },
    { frontage: 22, depth: 22, height: 133, podium: 12, setback: 5, crown: 13, facade: 'glass', trim: '#758d9f', glass: '#4f839c' },
    { frontage: 24, depth: 24, height: 77, podium: 8.5, setback: 4.3, crown: 6, facade: 'balconies', trim: '#bca79e', glass: '#56768c' },
    { frontage: 24, depth: 22, height: 118, podium: 10, setback: 4.2, crown: 10, facade: 'ribs', trim: '#b69e9e', glass: '#53668d' },
  ]),
]

export const skyline = [
  { x: -57, z: -151, width: 18, depth: 19, height: 102, crown: 9, color: '#7a7289' },
  { x: -39, z: -190, width: 19, depth: 21, height: 119, crown: 11, color: '#6c758e' },
  { x: -23, z: -213, width: 19, depth: 23, height: 144, crown: 14, color: '#766c86' },
  { x: -10, z: -181, width: 15, depth: 20, height: 103, crown: 9, color: '#636984' },
  { x: 22, z: -216, width: 24, depth: 20, height: 151, crown: 16, color: '#6a6a86' },
  { x: 29, z: -181, width: 20, depth: 18, height: 120, crown: 9, color: '#746983' },
  { x: 51, z: -161, width: 22, depth: 20, height: 97, crown: 7, color: '#737088' },
]
