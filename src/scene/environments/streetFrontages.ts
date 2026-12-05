import type { Color } from 'three'
import { buildingLine, sidewalkHeight, type StreetTower } from './streetBlockoutLayout'

type Dimensions = [number, number, number]
type Box = (position: Dimensions, size: Dimensions, color: string | Color) => void

export interface StorefrontLabel {
  position: Dimensions
  side: StreetTower['side']
  text: string
  width: number
}

export const storefrontLabels: StorefrontLabel[] = []

export function hasDetailedFrontage({ z }: StreetTower) {
  return z > -7
}

export function buildDetailedFrontage({ side, z, frontage }: StreetTower, accent: Color, boxes: {
  structure: Box
  glass: Box
  interior: Box
  neon: Box
  wallHalo: Box
  pavementHalo: Box
}) {
  const x = (offset: number) => side * (buildingLine - offset)
  const base = sidewalkHeight
  const frame = side === 1 ? '#29353b' : '#524849'
  const stone = side === 1 ? '#a8a19a' : '#b9a693'
  const bays = 5
  const bayWidth = frontage * 0.94 / bays

  boxes.structure([x(0.32), base + 4.24, z], [0.72, 0.58, frontage * 0.96], frame)
  boxes.structure([x(0.34), base + 0.14, z], [0.74, 0.26, frontage * 0.96], stone)
  boxes.structure([x(0.51), base + 3.69, z], [1.1, 0.22, frontage * 0.96], stone)
  boxes.neon([x(1.071), base + 3.67, z], [0.025, 0.07, frontage * 0.91], accent)
  boxes.wallHalo([x(1.11), base + 3.67, z], [1, 1.35, frontage * 0.94], accent)
  boxes.pavementHalo([x(1.93), base + 0.018, z], [3.72, 1, frontage - 0.5], accent)

  for (let column = 0; column <= bays; column++) {
    const columnZ = z + (column - bays / 2) * bayWidth
    boxes.structure([x(0.34), base + 1.94, columnZ], [0.74, 3.38, 0.33], stone)
    boxes.structure([x(0.52), base + 1.94, columnZ], [0.48, 3.34, 0.16], frame)
  }

  for (let bay = 0; bay < bays; bay++) {
    const bayZ = z + (bay - (bays - 1) / 2) * bayWidth
    const entrance = bay === 1 || bay === 3
    const opening = bayWidth - 0.37
    boxes.glass([x(0.105), base + 1.84, bayZ], [0.12, 3.19, opening], entrance ? '#49575d' : '#67757b')
    boxes.glass([x(0.087), base + 5.67, bayZ], [0.12, 1.49, opening - 0.04], '#687582')
    boxes.structure([x(0.18), base + 2.76, bayZ], [0.17, 0.065, opening], frame)
    boxes.structure([x(0.18), base + 5.67, bayZ], [0.16, 1.47, 0.062], frame)

    for (const end of [-1, 1]) {
      boxes.structure([x(0.32), base + 1.84, bayZ + end * opening * 0.48], [0.54, 3.18, 0.09], frame)
    }

    if (entrance) {
      const doorWidth = Math.min(opening * 0.68, 2.45)
      boxes.structure([x(0.39), base + 2.47, bayZ], [0.51, 0.13, doorWidth], frame)
      boxes.structure([x(0.39), base + 1.32, bayZ], [0.51, 2.16, 0.073], frame)
      boxes.structure([x(0.46), base + 0.036, bayZ], [0.92, 0.064, doorWidth], '#7d7775')
      boxes.interior([x(0.185), base + 2.58, bayZ], [0.09, 0.12, doorWidth * 0.86], '#c4a07f')

      for (const jamb of [-1, 1]) {
        boxes.structure([x(0.38), base + 1.32, bayZ + jamb * doorWidth / 2], [0.48, 2.17, 0.083], frame)
        boxes.structure([x(0.56), base + 1.1, bayZ + jamb * 0.16], [0.1, 0.34, 0.045], '#c4b7a4')
      }

      const text = bay === 1 ? (side === 1 ? 'LOBBY' : 'GALLERY') : (side === 1 ? 'MARKET' : 'COFFEE')
      storefrontLabels.push({ position: [x(0.69), base + 4.22, bayZ], side, text, width: doorWidth })
    } else {
      boxes.structure([x(0.2), base + 0.87, bayZ], [0.19, 0.13, opening], frame)
      boxes.structure([x(0.16), base + 1.79, bayZ], [0.15, 3.05, 0.054], frame)
      boxes.interior([x(0.178), base + 2.38, bayZ - opening * 0.23], [0.04, 0.18, 0.26], '#b58f6f')
      boxes.interior([x(0.178), base + 2.38, bayZ + opening * 0.23], [0.04, 0.18, 0.26], '#b58f6f')
    }
  }
}
