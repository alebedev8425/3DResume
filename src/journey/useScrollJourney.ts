import { useLayoutEffect, useRef, type RefObject } from 'react'
import {
  createScrollStops,
  progressAtScroll,
  rebaseScrollStops,
  type ScrollStop,
} from './scrollMapping'

const sectionIds = ['introduction', 'experience', 'projects', 'skills', 'education', 'contact'] as const
const readingLine = 0.45

export type JourneySection = (typeof sectionIds)[number]

export interface JourneySnapshot {
  readonly progress: number
  readonly activeSection: JourneySection
}

interface SectionPosition {
  id: JourneySection
  y: number
}

interface PageLayout {
  maxScroll: number
  viewportHeight: number
  sections: SectionPosition[]
}

function sameLayout(previous: PageLayout, next: PageLayout) {
  return previous.maxScroll === next.maxScroll
    && previous.viewportHeight === next.viewportHeight
    && previous.sections.length === next.sections.length
    && previous.sections.every((section, index) => {
      const other = next.sections[index]
      return section.id === other.id && section.y === other.y
    })
}

export function useScrollJourney(contentRef: RefObject<HTMLElement | null>): RefObject<JourneySnapshot> {
  const journey = useRef<JourneySnapshot>({ progress: 0, activeSection: 'introduction' })

  useLayoutEffect(() => {
    const content = contentRef.current
    if (!content) return
    const scroller = document.scrollingElement ?? document.documentElement

    const elements = sectionIds.flatMap((id) => {
      const element = content.querySelector<HTMLElement>(`#${id}`)
      return element ? [{ id, element }] : []
    })

    let layout: PageLayout | undefined
    let stops: readonly ScrollStop[] = []
    let frame = 0

    function measureAndUpdate() {
      frame = 0
      const scrollY = window.scrollY
      const viewportHeight = scroller.clientHeight
      const maxScroll = Math.max(0, scroller.scrollHeight - viewportHeight)
      const y = Math.min(maxScroll, Math.max(0, scrollY))
      const readingOffset = viewportHeight * readingLine
      const sections = elements
        .map(({ id, element }) => ({ id, y: Math.round(element.getBoundingClientRect().top + scrollY) }))
        .sort((a, b) => a.y - b.y)
      const next = { maxScroll, viewportHeight, sections }

      // Read section positions before honoring a scroll event. A browser can
      // adjust scrollY as part of its own scroll anchoring during a layout change.
      if (!layout || !sameLayout(layout, next)) {
        const starts = sections.map((section) => section.y - readingOffset)
        const baseline = createScrollStops(maxScroll, starts)
        stops = layout ? rebaseScrollStops(baseline, y, journey.current.progress) : baseline
        layout = next
      }

      let activeSection: JourneySection = 'introduction'
      for (const section of sections) {
        if (section.y > y + readingOffset) break
        activeSection = section.id
      }
      if (maxScroll > 0 && y === maxScroll) {
        activeSection = sections.at(-1)?.id ?? activeSection
      }

      const progress = progressAtScroll(stops, y)
      if (progress !== journey.current.progress || activeSection !== journey.current.activeSection) {
        journey.current = { progress, activeSection }
      }
    }

    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(measureAndUpdate)
    }

    measureAndUpdate()
    const observer = new ResizeObserver(scheduleUpdate)
    observer.observe(content)
    for (const { element } of elements) observer.observe(element)
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    window.addEventListener('pageshow', scheduleUpdate)

    return () => {
      window.cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      window.removeEventListener('pageshow', scheduleUpdate)
    }
  }, [contentRef])

  return journey
}
