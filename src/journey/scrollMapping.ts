export interface ScrollStop {
  y: number
  progress: number
}

export function createScrollStops(maxScroll: number, sectionStarts: readonly number[]): ScrollStop[] {
  if (maxScroll <= 0) return [{ y: 0, progress: 0 }]

  const positions = [0]
  for (const y of sectionStarts) {
    if (y > positions[positions.length - 1] + 1 && y < maxScroll - 1) {
      positions.push(y)
    }
  }
  positions.push(maxScroll)

  return positions.map((y, index) => ({ y, progress: index / (positions.length - 1) }))
}

export function progressAtScroll(stops: readonly ScrollStop[], y: number): number {
  for (let index = 1; index < stops.length; index++) {
    const end = stops[index]
    if (y <= end.y) {
      const start = stops[index - 1]
      const fraction = Math.max(0, (y - start.y) / (end.y - start.y))
      return start.progress + fraction * (end.progress - start.progress)
    }
  }

  return stops[stops.length - 1].progress
}

export function rebaseScrollStops(
  stops: readonly ScrollStop[],
  y: number,
  progress: number,
): readonly ScrollStop[] {
  if (Math.abs(progressAtScroll(stops, y) - progress) < 0.000001) return stops

  // The current view becomes a waypoint. Retain the other waypoints wherever
  // they still allow the camera to move forward with forward scroll.
  const before = stops.filter((stop) => stop.y < y && (stop.y === 0 || stop.progress < progress))
  const after = stops.filter((stop) => stop.y > y && (stop.progress === 1 || stop.progress > progress))
  return [...before, { y, progress }, ...after]
}
