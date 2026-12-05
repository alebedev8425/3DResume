import {
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  MathUtils,
  TorusGeometry,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

type Point = [number, number, number]
type Section = readonly [z: number, width: number, shoulder: number, center: number]

export const wheelRadius = 0.365
export const axlePositions = [-1.34, 1.36] as const

// The front of each car faces local -Z. Sections run from the nose to the rear.
const chassis: readonly Section[] = [
  [-2.29, 0.58, 0.41, 0.48], [-2.21, 0.82, 0.48, 0.54], [-2.02, 0.93, 0.62, 0.58],
  [-1.64, 1.01, 0.76, 0.64], [-1.36, 1.045, 0.80, 0.68], [-0.96, 1.02, 0.76, 0.71],
  [-0.58, 0.975, 0.69, 0.73], [-0.12, 0.95, 0.67, 0.73], [0.54, 1.01, 0.72, 0.75],
  [1.04, 1.06, 0.81, 0.77], [1.43, 1.07, 0.84, 0.79], [1.82, 1.03, 0.81, 0.77],
  [2.14, 0.93, 0.74, 0.75], [2.24, 0.83, 0.65, 0.69],
]

const cabin: readonly Section[] = [
  [-0.98, 0.77, 0.725, 0.745], [-0.79, 0.74, 0.81, 0.89], [-0.50, 0.68, 0.98, 1.10],
  [-0.20, 0.63, 1.085, 1.19], [0.10, 0.62, 1.115, 1.215], [0.45, 0.64, 1.08, 1.17],
  [0.88, 0.69, 0.96, 1.025], [1.22, 0.73, 0.84, 0.875], [1.40, 0.75, 0.797, 0.81],
]

type CarShape = { nose: number; roof: number; tail: number; wing: boolean }

const shapes: readonly CarShape[] = [
  { nose: 1, roof: 1, tail: 1, wing: false },
  { nose: 0.91, roof: 1.115, tail: 0.965, wing: true },
  { nose: 1.055, roof: 0.89, tail: 1.035, wing: false },
]

function sectionAt(sections: readonly Section[], z: number): Section {
  const end = sections.findIndex(([nextZ]) => nextZ >= z)
  if (end <= 0) return end === 0 ? sections[0] : sections[sections.length - 1]
  const [startZ, startWidth, startShoulder, startCenter] = sections[end - 1]
  const [endZ, endWidth, endShoulder, endCenter] = sections[end]
  const amount = (z - startZ) / (endZ - startZ)
  return [z, MathUtils.lerp(startWidth, endWidth, amount), MathUtils.lerp(startShoulder, endShoulder, amount), MathUtils.lerp(startCenter, endCenter, amount)]
}

function loft(sections: readonly Section[], detail: number, profile: (section: Section) => Point[]) {
  const start = sections[0][0]
  const end = sections[sections.length - 1][0]
  const rings = Array.from({ length: detail + 1 }, (_, i) => profile(sectionAt(sections, MathUtils.lerp(start, end, i / detail))))
  const ringSize = rings[0].length
  const points = rings.flat()
  const indices: number[] = []

  for (let ring = 0; ring < detail; ring++) {
    for (let i = 0; i < ringSize; i++) {
      const current = ring * ringSize + i
      const neighbor = ring * ringSize + (i + 1) % ringSize
      indices.push(current, neighbor, neighbor + ringSize, current, neighbor + ringSize, current + ringSize)
    }
  }

  const back = detail * ringSize
  for (let i = 1; i < ringSize - 1; i++) {
    indices.push(0, i + 1, i, back, back + i, back + i + 1)
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(points.flat(), 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function bodyGeometry(shape: CarShape) {
  return loft(chassis, 64, ([z, halfWidth, shoulder, center]) => {
    const width = halfWidth * MathUtils.lerp(z < 0 ? shape.nose : shape.tail, 1, Math.min(1, (2.28 - Math.abs(z)) / 0.95))
    const wheelDistance = Math.min(...axlePositions.map((axle) => Math.abs(axle - z)))
    const archRadius = wheelRadius + 0.048
    const arch = wheelRadius + Math.sqrt(Math.max(0, archRadius ** 2 - wheelDistance ** 2))
    const edge = wheelDistance < archRadius ? Math.max(0.24, Math.min(shoulder - 0.022, arch)) : 0.24
    const sill = MathUtils.lerp(0.24, edge, MathUtils.smoothstep(archRadius - wheelDistance, 0, 0.065))

    return [
      [-width * 0.63, 0.185, z], [width * 0.63, 0.185, z], [width * 0.91, sill, z],
      [width, Math.max(sill + 0.016, shoulder - 0.12), z], [width * 0.985, shoulder, z],
      [width * 0.68, MathUtils.lerp(shoulder, center, 0.5) + 0.015, z], [0, center, z],
      [-width * 0.68, MathUtils.lerp(shoulder, center, 0.5) + 0.015, z], [-width * 0.985, shoulder, z],
      [-width, Math.max(sill + 0.016, shoulder - 0.12), z], [-width * 0.91, sill, z],
    ]
  })
}

function canopyGeometry(shape: CarShape) {
  return loft(cabin, 22, ([z, width, shoulder, center]) => {
    const roofY = 0.72 + (center - 0.72) * shape.roof
    const windowY = 0.72 + (shoulder - 0.72) * shape.roof
    return [
      [-width, 0.69, z], [width, 0.69, z], [width * 0.97, windowY, z],
      [width * 0.70, roofY - 0.014, z], [0, roofY, z],
      [-width * 0.70, roofY - 0.014, z], [-width * 0.97, windowY, z],
    ]
  })
}

function box(width: number, height: number, length: number, x: number, y: number, z: number, yaw = 0) {
  return new BoxGeometry(width, height, length).rotateY(yaw).translate(x, y, z)
}

function combine(parts: BufferGeometry[]) {
  const geometry = mergeGeometries(parts)
  for (const part of parts) part.dispose()
  return geometry
}

export const supercarShapes = shapes.map((shape) => {
  const trim = [
    box(1.59, 0.045, 0.19, 0, 0.232, -2.13),
    box(1.04, 0.124, 0.085, 0, 0.37, -2.215),
    box(1.60 * shape.tail, 0.18, 0.17, 0, 0.322, 2.218),
    box(1.59 * shape.tail, 0.082, 0.088, 0, 0.579, 2.222),
    box(0.28, 0.095, 0.039, 0, 0.454, 2.228),
  ]
  const lamps: BufferGeometry[] = []
  const tails: BufferGeometry[] = []
  const brightwork: BufferGeometry[] = []

  for (const side of [-1, 1]) {
    trim.push(
      box(0.13, 0.097, 1.82, side * 0.915, 0.244, 0.015),
      box(0.32 * shape.nose, 0.102, 0.13, side * 0.65 * shape.nose, 0.39, -2.13, side * 0.26),
      box(0.034, 0.155, 0.38, side * 0.987, 0.55, 0.54, side * -0.13),
      box(0.065, 0.027, 0.14, side * 0.77, 0.786, -0.37),
      box(0.151, 0.078, 0.13, side * 0.858, 0.828, -0.37, side * 0.27),
      box(0.15, 0.018, 0.16, side * 0.62, 0.247, 2.16),
      box(0.042, 0.09, 0.12, side * 0.215, 0.267, 2.276),
      box(0.042, 0.09, 0.12, side * 0.383, 0.267, 2.276),
    )
    lamps.push(
      box(0.265 * shape.nose, 0.033, 0.045, side * 0.66 * shape.nose, 0.511, -2.186, side * 0.22),
      box(0.039, 0.023, 0.195, side * 0.803 * shape.nose, 0.56, -2.105, side * -0.28),
    )
    tails.push(box(0.55 * shape.tail, 0.030, 0.034, side * 0.471 * shape.tail, 0.588, 2.272, side * -0.04))
    brightwork.push(
      box(0.019, 0.018, 0.15, side * 0.967, 0.665, -0.04),
      box(0.155, 0.040, 0.052, side * 0.6, 0.336, 2.291),
    )
  }

  if (shape.wing) trim.push(box(1.79, 0.056, 0.29, 0, 0.971, 1.99), box(0.065, 0.19, 0.13, -0.54, 0.866, 2.0), box(0.065, 0.19, 0.13, 0.54, 0.866, 2.0))

  return {
    body: bodyGeometry(shape), glass: canopyGeometry(shape), trim: combine(trim),
    lamps: combine(lamps), tails: combine(tails), brightwork: combine(brightwork),
  }
})

const rimFace = 0.130
const tire = new CylinderGeometry(wheelRadius, wheelRadius, 0.255, 28, 1).rotateZ(-Math.PI / 2)
const rimBase = new CylinderGeometry(wheelRadius * 0.735, wheelRadius * 0.735, 0.263, 28, 1).rotateZ(-Math.PI / 2)

const rimParts: BufferGeometry[] = [
  new TorusGeometry(wheelRadius * 0.739, 0.017, 7, 28).rotateY(Math.PI / 2).translate(rimFace, 0, 0),
  new CylinderGeometry(0.070, 0.070, 0.046, 12).rotateZ(-Math.PI / 2).translate(rimFace, 0, 0),
]

for (let spoke = 0; spoke < 8; spoke++) {
  const angle = spoke * Math.PI / 4
  rimParts.push(box(0.026, 0.212, 0.029, rimFace + 0.005, 0.154, 0.028).rotateX(angle))
}

export const supercarWheel = { tire, rimBase, spokes: combine(rimParts) }
