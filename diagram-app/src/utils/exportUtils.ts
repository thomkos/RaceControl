import Konva from 'konva'
import { Diagram } from '../types/diagram'
import { getAnchorPoint } from './geometry'

export function exportToPNG(stage: Konva.Stage, filename: string, pixelRatio = 2) {
  // Hide transformer before export
  const uri = stage.toDataURL({ pixelRatio, mimeType: 'image/png' })
  triggerDownload(uri, `${filename}.png`)
}

export function exportToSVG(diagram: Diagram, filename: string) {
  const svg = buildSVG(diagram)
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
  triggerBlobDownload(blob, `${filename}.svg`)
}

export function exportToJSON(diagram: Diagram, filename: string) {
  const json = JSON.stringify(diagram, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  triggerBlobDownload(blob, `${filename}.json`)
}

function triggerDownload(dataUrl: string, filename: string) {
  const a = document.createElement('a')
  a.download = filename
  a.href = dataUrl
  a.click()
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  triggerDownload(url, filename)
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}

function escapeXml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function buildSVG(diagram: Diagram): string {
  const PAD = 40
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity

  if (diagram.nodes.length === 0) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"/>`
  }

  for (const n of diagram.nodes) {
    minX = Math.min(minX, n.x)
    minY = Math.min(minY, n.y)
    maxX = Math.max(maxX, n.x + n.width)
    maxY = Math.max(maxY, n.y + n.height)
  }

  const W = maxX - minX + PAD * 2
  const H = maxY - minY + PAD * 2
  const ox = minX - PAD
  const oy = minY - PAD

  const nodeMap = new Map(diagram.nodes.map(n => [n.id, n]))

  const edgesSVG = diagram.edges.map(edge => {
    const from = nodeMap.get(edge.fromNodeId)
    const to   = nodeMap.get(edge.toNodeId)
    if (!from || !to) return ''
    const fp = getAnchorPoint(from, edge.fromAnchor)
    const tp = getAnchorPoint(to,   edge.toAnchor)
    const x1 = fp.x - ox, y1 = fp.y - oy
    const x2 = tp.x - ox, y2 = tp.y - oy
    const dash = edge.style.dashed ? 'stroke-dasharray="6,4"' : ''
    const marker = edge.style.arrowEnd ? 'marker-end="url(#arrow)"' : ''
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${escapeXml(edge.style.stroke)}" stroke-width="${edge.style.strokeWidth}" ${dash} ${marker}/>`
  }).join('\n  ')

  const nodesSVG = diagram.nodes.map(node => {
    const nx = node.x - ox
    const ny = node.y - oy
    const { fill, stroke, strokeWidth, fontSize, fontColor } = node.style
    const cx = nx + node.width / 2
    const cy = ny + node.height / 2
    const label = escapeXml(node.label)
    let shape = ''

    if (node.type === 'rectangle') {
      shape = `<rect x="${nx}" y="${ny}" width="${node.width}" height="${node.height}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" rx="4"/>`
    } else if (node.type === 'circle') {
      shape = `<ellipse cx="${cx}" cy="${cy}" rx="${node.width/2}" ry="${node.height/2}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"/>`
    } else if (node.type === 'diamond') {
      const pts = `${cx},${ny} ${nx+node.width},${cy} ${cx},${ny+node.height} ${nx},${cy}`
      shape = `<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"/>`
    } else if (node.type === 'text') {
      shape = `<text x="${nx}" y="${ny}" font-size="${fontSize}" fill="${fontColor}">${label}</text>`
      return shape
    }

    const text = label
      ? `<text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle" font-size="${fontSize}" fill="${fontColor}" font-family="sans-serif">${label}</text>`
      : ''
    return `${shape}\n  ${text}`
  }).join('\n  ')

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <marker id="arrow" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
      <polygon points="0 0,10 3.5,0 7" fill="#555"/>
    </marker>
  </defs>
  ${edgesSVG}
  ${nodesSVG}
</svg>`
}
