import { usableRect, rectanglesOverlap, type DockRect } from './companion-docking'

/** Reads only public layout boxes. Background scenery never becomes an obstacle. */
export function measureCompanionObstacles(doc: Document, viewport: DockRect) {
  const result: DockRect[] = [], view = doc.defaultView!
  const stage = doc.querySelector('.tc-cinematic-stage'), narrative = doc.querySelector('.tc-cinematic-narrative')
  const overCopy = (Number.parseInt(stage ? view.getComputedStyle(stage).zIndex : '0') || 0) > (Number.parseInt(narrative ? view.getComputedStyle(narrative).zIndex : '2') || 2)
  const add = (rect: DockRect) => { if (usableRect(rect) && rectanglesOverlap(rect, viewport)) result.push({ left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom }) }
  for (const element of doc.querySelectorAll<HTMLElement>('.tc-copy,.tc-conecta-heading,.tc-launch-copy,.tc-closing-copy')) {
    const style = view.getComputedStyle(element)
    if (style.display === 'none' || style.visibility === 'hidden' || Number.parseFloat(style.opacity) === 0) continue
    const box = element.getBoundingClientRect()
    if (!rectanglesOverlap(box, viewport)) continue
    const range = doc.createRange(); range.selectNodeContents(element)
    const ink = typeof range.getBoundingClientRect === 'function' ? range.getBoundingClientRect() : box
    // Closing copy spans multiple transparent columns. Only its rendered text
    // lines and real interactive boxes obstruct the actor, never that union.
    const isClosing = element.classList.contains('tc-closing-copy')
    if (isClosing) {
      const texts = doc.createTreeWalker(element, 4)
      for (let node = texts.nextNode(); node; node = texts.nextNode()) {
        if (!node.textContent?.trim()) continue
        range.selectNodeContents(node)
        if (typeof range.getClientRects === 'function') for (const line of Array.from(range.getClientRects())) add(line)
        else if (typeof range.getBoundingClientRect === 'function') add(range.getBoundingClientRect())
      }
    } else add(usableRect(ink) ? ink : box)
    if (element.classList.contains('tc-copy') && usableRect(ink)) {
      const start = `${Math.max(0, ink.top - box.top - 2).toFixed(1)}px`
      if (element.style.getPropertyValue('--companion-veil-start') !== start) element.style.setProperty('--companion-veil-start', start)
    }
    if (!overCopy && !isClosing) {
      if (style.backgroundImage && style.backgroundImage !== 'none' || style.backgroundColor && style.backgroundColor !== 'rgba(0, 0, 0, 0)' && style.backgroundColor !== 'transparent') add(box)
      const veil = view.getComputedStyle(element, '::before')
      if (veil.backgroundImage && veil.backgroundImage !== 'none') {
        const top = Math.max(ink.top, box.top + (Number.parseFloat(veil.top) || 0))
        add({ left: box.left, right: box.right, top, bottom: Math.max(ink.bottom, box.bottom - (Number.parseFloat(veil.bottom) || 0)) })
      }
    }
  }
  for (const element of doc.querySelectorAll<HTMLElement>('.tc-closing-logo,.tc-brand,.tc-progress,.tc-scroll-cue,.tc-hero-actions,.tc-contact-bottom a,.tc-process li,.tc-inline-media-controls,.tc-controls')) {
    const style = view.getComputedStyle(element)
    if (style.display !== 'none' && style.visibility !== 'hidden' && Number.parseFloat(style.opacity) !== 0) add(element.getBoundingClientRect())
  }
  return result
}
