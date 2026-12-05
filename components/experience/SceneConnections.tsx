'use client'

import { useEffect, useRef, type RefObject } from 'react'
import { connectionProgress, createConnection, pointOnConnection, type SceneConnection } from './scene-connections'
import './scene-connections.css'

const SVG_NS = 'http://www.w3.org/2000/svg'
const CHAPTERS = ['inicio', 'atender', 'explicar', 'construir']

/** Scroll-linked copper traces join the measured title margins, without taking input. */
export function SceneConnections({ rootRef, reducedMotion }: { rootRef: RefObject<HTMLElement | null>; reducedMotion: boolean }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const groupRef = useRef<SVGGElement>(null)

  useEffect(() => {
    const root = rootRef.current, svg = svgRef.current, group = groupRef.current
    if (!root || !svg || !group) return
    let disposed = false, frame = 0, dirty = true, rootTop = 0
    let wires: Array<{ model: SceneConnection; line: SVGPathElement; head: SVGCircleElement }> = []
    const titles = CHAPTERS.map(id => root.querySelector<HTMLElement>(`#${id} .tc-copy h1, #${id} .tc-copy h2, #${id} .tc-conecta-heading h2`)).filter((element): element is HTMLElement => Boolean(element))
    const node = <T extends keyof SVGElementTagNameMap>(tag: T, attributes: Record<string, string>) => {
      const element = document.createElementNS(SVG_NS, tag)
      for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value)
      group.append(element)
      return element
    }
    function measure() {
      const bounds = root!.getBoundingClientRect()
      rootTop = bounds.top + window.scrollY
      const width = bounds.width || window.innerWidth
      svg!.style.height = `${Math.max(1, bounds.height)}px`
      group!.replaceChildren()
      const boxes = titles.map(title => {
        const box = title.getBoundingClientRect()
        return { left: box.left - bounds.left, right: box.right - bounds.left, top: box.top - bounds.top, bottom: box.bottom - bounds.top }
      })
      wires = boxes.slice(0, -1).flatMap((box, index) => {
        const next = boxes[index + 1]
        if (next.top <= box.bottom) return []
        const model = createConnection(box, next, width)
        node('path', { d: model.path, class: 'tc-connection-base' })
        const line = node('path', { d: model.path, pathLength: '1', class: 'tc-connection-draw' })
        for (const point of [model.from, model.to]) node('circle', { cx: String(point.x), cy: String(point.y), r: '3', class: 'tc-connection-terminal' })
        const head = node('circle', { r: '3', class: 'tc-connection-head' })
        return [{ model, line, head }]
      })
    }
    function draw() {
      frame = 0
      if (disposed) return
      if (dirty) { measure(); dirty = false }
      for (const { model, line, head } of wires) {
        const progress = reducedMotion ? 1 : connectionProgress(model, window.scrollY - rootTop, window.innerHeight)
        line.style.strokeDashoffset = String(1 - progress)
        const point = pointOnConnection(model, progress)
        head.setAttribute('cx', String(point.x)); head.setAttribute('cy', String(point.y))
        head.style.opacity = !reducedMotion && progress > 0 && progress < 1 ? '1' : '0'
      }
    }
    function schedule() { if (!frame && !disposed) frame = window.requestAnimationFrame(draw) }
    function resize() { dirty = true; schedule() }
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize)
    observer?.observe(root)
    titles.forEach(title => observer?.observe(title))
    window.addEventListener('resize', resize)
    window.addEventListener('scroll', schedule, { passive: true })
    document.fonts?.ready.then(() => { if (!disposed) resize() })
    schedule()
    return () => {
      disposed = true
      if (frame) window.cancelAnimationFrame(frame)
      observer?.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', schedule)
      group.replaceChildren()
    }
  }, [rootRef, reducedMotion])

  return <svg ref={svgRef} className="tc-scene-connections" aria-hidden="true" focusable="false" data-reduced-motion={reducedMotion}><g ref={groupRef} /></svg>
}
