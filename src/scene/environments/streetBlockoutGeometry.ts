import { Color } from 'three'
import { buildDetailedFrontage, hasDetailedFrontage } from './streetFrontages'
import {
  buildingLine,
  roadWidth,
  sidewalkHeight,
  sidewalkWidth,
  skyline,
  streetCenterZ,
  streetLength,
  streetTowers,
  type StreetTower,
} from './streetBlockoutLayout'

type Dimensions = [number, number, number]
type AddBox = (position: Dimensions, size: Dimensions, color: string | Color) => void

export interface StreetInstance {
  position: Dimensions
  size: Dimensions
  color: Color
  rotationY?: number
}

export const streetGeometry = {
  structures: [] as StreetInstance[],
  glazing: [] as StreetInstance[],
  warmWindows: [] as StreetInstance[],
  windowInteriors: [] as StreetInstance[],
  neon: [] as StreetInstance[],
  wallHalos: [] as StreetInstance[],
  pavementHalos: [] as StreetInstance[],
}

export const storefrontLights: { position: Dimensions; color: Color }[] = []

function addTo(instances: StreetInstance[]): AddBox {
  return (position, size, color) => {
    instances.push({ position, size, color: new Color(color) })
  }
}

const structure = addTo(streetGeometry.structures)
const windowGlass = addTo(streetGeometry.glazing)
const warmWindow = addTo(streetGeometry.warmWindows)
const neon = addTo(streetGeometry.neon)
const wallHalo = addTo(streetGeometry.wallHalos)
const pavementHalo = addTo(streetGeometry.pavementHalos)

function buildStreet() {
  const curb = roadWidth / 2
  const sidewalkCenter = curb + sidewalkWidth / 2
  structure([0, -0.17, -110], [274, 0.28, 335], '#514a59')
  structure([0, -0.02, streetCenterZ], [roadWidth, 0.04, streetLength], '#4a4552')

  const nearEnd = streetCenterZ + streetLength / 2
  const farEnd = streetCenterZ - streetLength / 2
  for (let z = nearEnd - 3; z > farEnd + 3; z -= 7) {
    structure([0, 0.009, z], [0.12, 0.012, 3.25], '#b39a68')
  }

  for (const side of [-1, 1]) {
    structure([side * sidewalkCenter, sidewalkHeight / 2, streetCenterZ], [sidewalkWidth, sidewalkHeight, streetLength], '#a59a93')
    structure([side * (curb + 0.085), sidewalkHeight / 2, streetCenterZ], [0.17, sidewalkHeight + 0.006, streetLength], '#c3ada1')
    structure([side * (curb - 0.55), 0.007, streetCenterZ], [0.08, 0.012, streetLength], '#9b8b8d')

    for (const z of [21.5, 5, -14]) {
      const x = side * (curb + 0.58)
      const lightX = side * (curb - 0.08)
      structure([x, sidewalkHeight + 0.16, z], [0.34, 0.32, 0.35], '#494346')
      structure([x, sidewalkHeight + 2.79, z], [0.13, 5.57, 0.13], '#3b4147')
      structure([(x + lightX) / 2, 5.69, z], [0.82, 0.105, 0.12], '#3b4147')
      structure([lightX, 5.68, z], [0.48, 0.14, 0.3], '#41464b')
      neon([lightX, 5.599, z], [0.37, 0.022, 0.23], '#ffdeac')
      pavementHalo([side * (curb - 0.27), 0.015, z], [7, 1, 8], '#b99669')
      pavementHalo([side * (curb + 1.44), sidewalkHeight + 0.014, z], [4.2, 1, 8], '#a58961')
    }
  }
}

const signColors = ['#ff42b9', '#3bdcff', '#a678ff', '#ff875d', '#50f6e1'] as const
const roomTints = ['#ffd4a4', '#ffebce', '#c5d9ed', '#efb782', '#ffe1b8'].map((color) => new Color(color))

function windowSample(tower: number, face: number, floor: number, column: number) {
  const seed = (tower + 1) * 13931 + face * 1013 + floor * 283 + column * 173
  const mixed = Math.imul(seed ^ (seed >>> 11), 0x45d9f3b)
  return ((mixed ^ (mixed >>> 13)) >>> 0) / 0x100000000
}

function addWindowInterior(
  position: Dimensions,
  width: number,
  height: number,
  along: 'x' | 'z',
  normal: number,
  sample: number,
) {
  const tint = roomTints[Math.floor(sample * roomTints.length)].clone()
  tint.multiplyScalar(0.76 + (sample * 7.9 % 1) * 0.46)
  streetGeometry.windowInteriors.push({
    position,
    size: [width, height, 1],
    rotationY: along === 'z' ? normal * Math.PI / 2 : normal === 1 ? 0 : Math.PI,
    color: tint,
  })
}

function buildTower(tower: StreetTower, index: number) {
  const { side, z, frontage, depth, height, podium, setback, crown, facade, trim, glass } = tower
  const facadeX = side * buildingLine
  const podiumDepth = depth + setback + 1.6
  const podiumX = facadeX + side * podiumDepth / 2
  const towerX = facadeX + side * (setback + depth / 2)
  const towerSpan = frontage - (facade === 'glass' ? 4 : 2.8)
  const base = sidewalkHeight
  const shaftBottom = podium + base
  const shaftHeight = height - podium
  const roof = base + height
  const facadeColor = new Color(glass)
  const podiumColor = new Color(trim).lerp(new Color('#afa5a3'), 0.36)
  const accent = new Color(signColors[(index + (side === -1 ? 4 : 0)) % signColors.length])
  const detailed = hasDetailedFrontage(tower)

  structure([podiumX, base + podium / 2, z], [podiumDepth, podium, frontage], podiumColor)
  structure([podiumX, shaftBottom - 0.26, z], [podiumDepth + 0.4, 0.4, frontage + 0.2], trim)
  if (detailed) {
    buildDetailedFrontage(tower, accent, { structure, glass: windowGlass, interior: warmWindow, neon, wallHalo, pavementHalo })
    storefrontLights.push({ position: [facadeX - side * 1.15, base + 3.44, z - 3.2], color: accent })
  } else {
    structure([facadeX - side * 0.35, base + 3.9, z], [0.84, 0.26, frontage * 0.94], trim)
    const bays = Math.max(4, Math.round(frontage / 3.3))
    const bayWidth = frontage * 0.93 / bays
    for (let bay = 0; bay < bays; bay++) {
      const bayZ = z + (bay - (bays - 1) / 2) * bayWidth
      windowGlass([facadeX - side * 0.043, base + 1.86, bayZ], [0.096, 3.3, bayWidth - 0.33], '#495263')
      windowGlass([facadeX - side * 0.038, base + 5.7, bayZ], [0.087, 1.64, bayWidth - 0.4], '#687184')
      const sample = windowSample(index, 4, 0, bay)
      if (sample < 0.38) {
        addWindowInterior([facadeX - side * 0.112, base + 1.86, bayZ], bayWidth - 0.33, 3.3, 'z', -side,
          windowSample(index, 4, 1, bay))
      }
    }
  }

  const shaftColor = facade === 'glass' ? new Color(glass).lerp(new Color(trim), 0.6) : trim
  structure([towerX, shaftBottom + shaftHeight / 2, z], [depth, shaftHeight, towerSpan], shaftColor)

  const floorHeight = 3.45
  const floorCount = Math.floor((shaftHeight - 1.1) / floorHeight)
  const faces = [
    { along: 'z', edge: towerX - depth / 2, normal: -1, span: towerSpan },
    { along: 'z', edge: towerX + depth / 2, normal: 1, span: towerSpan },
    { along: 'x', edge: z - towerSpan / 2, normal: -1, span: depth },
    { along: 'x', edge: z + towerSpan / 2, normal: 1, span: depth },
  ] as const

  for (let floor = 0; floor < floorCount; floor++) {
    const y = shaftBottom + 1.75 + floor * floorHeight

    const hasBalconies = facade === 'balconies'
    if (hasBalconies) {
      windowGlass([towerX, y, z], [depth + 0.13, 2.11, towerSpan + 0.13], glass)
      structure([towerX, y - 1.3, z], [depth + 1.45, 0.2, towerSpan + 0.84], trim)
    }

    for (const [faceIndex, face] of faces.entries()) {
      const columns = Math.max(2, Math.round(face.span / 2.85))
      const bay = (face.span - 0.65) / columns
      const floorUse = windowSample(index, faceIndex, floor, 46)
      const occupied = hasBalconies ? 0.25 : floorUse > 0.82 ? 0.53 : 0.16

      for (let column = 0; column < columns; column++) {
        const offset = (column - (columns - 1) / 2) * bay
        const sample = windowSample(index, faceIndex, floor, column)
        const position = (outset: number): Dimensions => {
          const edge = face.edge + face.normal * outset
          return face.along === 'z' ? [edge, y, z + offset] : [towerX + offset, y, edge]
        }

        if (!hasBalconies) {
          const panelColor = facadeColor.clone().multiplyScalar(0.81 + sample * 0.40)
          const paneSize: Dimensions = face.along === 'z' ? [0.105, 2.77, bay * 0.91] : [bay * 0.91, 2.77, 0.105]
          windowGlass(position(0.035), paneSize, panelColor)
        }

        if (sample < occupied) {
          addWindowInterior(position(0.11), bay * (hasBalconies ? 0.81 : 0.91), hasBalconies ? 2.08 : 2.76,
            face.along, face.normal, windowSample(index, faceIndex, floor, column + 91))
        }
      }
    }
  }

  if (facade === 'ribs') {
    for (const offset of [-0.38, -0.19, 0, 0.19, 0.38]) {
      const edge = towerX - side * (depth / 2 + 0.12)
      structure([edge, shaftBottom + shaftHeight / 2, z + towerSpan * offset], [0.36, shaftHeight, 0.24], trim)
    }
  }

  const crownWidth = facade === 'balconies' ? 0.83 : 0.72
  structure([towerX, roof + crown * 0.27, z], [depth * crownWidth, crown * 0.54, towerSpan * 0.82], trim)
  structure([towerX, roof + crown * 0.76, z], [depth * 0.46, crown * 0.44, towerSpan * 0.54], shaftColor)
  structure([towerX, roof + 0.12, z], [depth + 0.46, 0.26, towerSpan + 0.46], trim)

  const core = accent.clone().lerp(new Color('#fff1fa'), 0.21)
  const signLength = frontage * (0.55 + (index % 3) * 0.15)
  const signX = facadeX - side * 0.81
  const signY = base + 4
  if (!detailed) {
    neon([signX, signY, z], [0.09, 0.132, signLength], core)
    wallHalo([signX - side * 0.065, signY, z], [1, 2.4, signLength + 3.6], accent)
    pavementHalo([facadeX - side * 2.1, base + 0.018, z], [4.1, 1, signLength + 5], accent)
  }

  if (index % 3 !== 2) {
    const verticalHeight = shaftHeight * (0.29 + (index % 3) * 0.13)
    const verticalY = shaftBottom + shaftHeight * 0.51
    const verticalZ = z + towerSpan * (index % 2 === 0 ? 0.4 : -0.4)
    const towerFace = towerX - side * (depth / 2 + (facade === 'balconies' ? 0.78 : 0.36))
    neon([towerFace, verticalY, verticalZ], [0.15, verticalHeight, 0.15], accent)
    wallHalo([towerFace - side * 0.095, verticalY, verticalZ], [1, verticalHeight + 4, 2.7], accent)
  }

  if (index % 3 !== 1) {
    const bladeX = facadeX - side * 0.86
    const bladeY = base + Math.min(6.7, podium - 1.85)
    const bladeZ = z + frontage * (index % 2 === 0 ? 0.24 : -0.22)
    structure([bladeX, bladeY, bladeZ], [1.82, 3.92, 0.17], '#282036')
    wallHalo([facadeX - side * 0.32, bladeY, bladeZ], [1, 5.4, 4.7], accent)

    for (const face of [-1, 1]) {
      const litZ = bladeZ + face * 0.096
      for (const edge of [-1, 1]) {
        neon([bladeX + edge * 0.75, bladeY, litZ], [0.056, 3.56, 0.035], core)
        neon([bladeX, bladeY + edge * 1.78, litZ], [1.54, 0.056, 0.035], core)
      }
      for (const [bar, length] of [0.84, 0.56, 0.72].entries()) {
        neon([bladeX, bladeY + 0.61 - bar * 0.58, litZ], [length, 0.118, 0.035], accent)
      }
    }
  }
}

buildStreet()
streetTowers.forEach(buildTower)

for (const [index, { x, z, width, depth, height, crown, color }] of skyline.entries()) {
  structure([x, height / 2, z], [width, height, depth], color)
  structure([x, height + crown / 2, z], [width * 0.7, crown, depth * 0.82], color)
  for (let y = 18; y < height - 1; y += 5.4) {
    windowGlass([x, y, z], [width + 0.08, 2.8, depth + 0.08], '#66768e')
  }
  if (index % 2 === 0) {
    neon([x, height + crown - 0.4, z + depth * 0.41 + 0.06], [width * 0.62, 0.26, 0.12], signColors[index % signColors.length])
  }
}
