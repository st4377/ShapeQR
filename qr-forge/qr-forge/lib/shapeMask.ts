// lib/shapeMask.ts
// Core shape masking engine — converts any shape into a pixel mask

export type ShapeType = 'text' | 'preset' | 'image'
export type PresetShape = 'star' | 'heart' | 'hexagon' | 'diamond' | 'triangle' | 'circle' | 'shield' | 'arrow'

export interface ShapeConfig {
  type: ShapeType
  // text
  text?: string
  font?: string
  // preset
  preset?: PresetShape
  // image
  imageDataUrl?: string
  imageThreshold?: number  // 0-255, brightness threshold for mask
  invertImage?: boolean
}

/**
 * Generates a black/white pixel mask canvas from a shape config.
 * WHITE pixels = show QR module | BLACK pixels = hide QR module
 */
export async function generateShapeMask(config: ShapeConfig, size: number): Promise<ImageData> {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  // Fill black (hidden by default)
  ctx.fillStyle = 'black'
  ctx.fillRect(0, 0, size, size)
  ctx.fillStyle = 'white'

  const cx = size / 2
  const cy = size / 2
  const r = size * 0.44

  switch (config.type) {
    case 'text':
      await drawTextMask(ctx, config.text || 'QR', config.font || 'Impact', size)
      break
    case 'preset':
      drawPresetMask(ctx, config.preset || 'circle', cx, cy, r)
      break
    case 'image':
      await drawImageMask(ctx, config.imageDataUrl!, size, config.imageThreshold ?? 128, config.invertImage ?? false)
      break
  }

  return ctx.getImageData(0, 0, size, size)
}

async function drawTextMask(ctx: CanvasRenderingContext2D, text: string, font: string, size: number) {
  const upper = text.toUpperCase().trim()
  const charCount = upper.length

  // ✅ More aggressive sizing — needs to cover at least 50% of QR area
  let fontSize = Math.floor(size / Math.max(charCount * 0.52, 1))
  fontSize = Math.min(fontSize, Math.floor(size * 0.88))
  fontSize = Math.max(fontSize, 60)

  ctx.font = `900 ${fontSize}px "${font}", Impact, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  // ✅ Wider spread for thicker fill
  const spread = 5
  for (let dx = -spread; dx <= spread; dx++) {
    for (let dy = -spread; dy <= spread; dy++) {
      ctx.fillText(upper, size / 2 + dx, size / 2 + dy)
    }
  }
  ctx.fillText(upper, size / 2, size / 2)
}

function drawPresetMask(ctx: CanvasRenderingContext2D, preset: PresetShape, cx: number, cy: number, r: number) {
  ctx.beginPath()

  switch (preset) {
    case 'circle':
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      break
    case 'star':
      for (let i = 0; i < 10; i++) {
        const angle = (i * Math.PI) / 5 - Math.PI / 2
        const radius = i % 2 === 0 ? r : r * 0.42
        const x = cx + Math.cos(angle) * radius
        const y = cy + Math.sin(angle) * radius
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      }
      break
    case 'heart':
      ctx.moveTo(cx, cy + r * 0.32)
      ctx.bezierCurveTo(cx, cy - r * 0.08, cx - r, cy - r * 0.08, cx - r, cy - r * 0.38)
      ctx.bezierCurveTo(cx - r, cy - r * 0.92, cx, cy - r * 0.92, cx, cy - r * 0.55)
      ctx.bezierCurveTo(cx, cy - r * 0.92, cx + r, cy - r * 0.92, cx + r, cy - r * 0.38)
      ctx.bezierCurveTo(cx + r, cy - r * 0.08, cx, cy - r * 0.08, cx, cy + r * 0.32)
      break
    case 'hexagon':
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3 - Math.PI / 6
        const x = cx + Math.cos(angle) * r
        const y = cy + Math.sin(angle) * r
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      }
      break
    case 'diamond':
      ctx.moveTo(cx, cy - r)
      ctx.lineTo(cx + r * 0.65, cy)
      ctx.lineTo(cx, cy + r)
      ctx.lineTo(cx - r * 0.65, cy)
      break
    case 'triangle':
      ctx.moveTo(cx, cy - r)
      ctx.lineTo(cx + r, cy + r * 0.82)
      ctx.lineTo(cx - r, cy + r * 0.82)
      break
    case 'shield':
      ctx.moveTo(cx, cy - r)
      ctx.lineTo(cx + r * 0.8, cy - r * 0.5)
      ctx.lineTo(cx + r * 0.8, cy + r * 0.1)
      ctx.bezierCurveTo(cx + r * 0.8, cy + r * 0.7, cx, cy + r, cx, cy + r)
      ctx.bezierCurveTo(cx, cy + r, cx - r * 0.8, cy + r * 0.7, cx - r * 0.8, cy + r * 0.1)
      ctx.lineTo(cx - r * 0.8, cy - r * 0.5)
      break
    case 'arrow':
      ctx.moveTo(cx, cy - r)
      ctx.lineTo(cx + r, cy)
      ctx.lineTo(cx + r * 0.4, cy)
      ctx.lineTo(cx + r * 0.4, cy + r)
      ctx.lineTo(cx - r * 0.4, cy + r)
      ctx.lineTo(cx - r * 0.4, cy)
      ctx.lineTo(cx - r, cy)
      break
  }

  ctx.closePath()
  ctx.fill()
}

/**
 * Image/Logo mask — converts uploaded image to a shape mask.
 * Uses brightness thresholding: pixels brighter than threshold become white (visible).
 * invertImage=true makes dark areas the visible shape (better for logos on white bg).
 */
async function drawImageMask(
  ctx: CanvasRenderingContext2D,
  dataUrl: string,
  size: number,
  threshold: number,
  invert: boolean
) {
  return new Promise<void>((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      // Draw image centered and scaled to fill
      const scale = Math.max(size / img.width, size / img.height)
      const sw = img.width * scale
      const sh = img.height * scale
      const sx = (size - sw) / 2
      const sy = (size - sh) / 2

      ctx.drawImage(img, sx, sy, sw, sh)

      // Get pixel data and apply threshold
      const imgData = ctx.getImageData(0, 0, size, size)
      const d = imgData.data

      for (let i = 0; i < d.length; i += 4) {
        const brightness = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114)
        const alpha = d[i + 3]

        // Transparent pixels always become background
        if (alpha < 30) {
          d[i] = 0; d[i + 1] = 0; d[i + 2] = 0; d[i + 3] = 255
          continue
        }

        const isVisible = invert ? brightness < threshold : brightness >= threshold
        const v = isVisible ? 255 : 0
        d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 255
      }

      ctx.putImageData(imgData, 0, 0)
      resolve()
    }
    img.onerror = reject
    img.src = dataUrl
  })
}

/**
 * Applies the shape mask to a QR canvas.
 * Always preserves the 3 finder patterns (corner squares) for scannability.
 */
export function applyMaskToQR(
  qrCanvas: HTMLCanvasElement,
  maskData: ImageData,
  bgColor: string,
  size: number
): ImageData {
  const ctx = qrCanvas.getContext('2d')!
  const qrData = ctx.getImageData(0, 0, size, size)
  const output = ctx.createImageData(size, size)

  const bgR = parseInt(bgColor.slice(1, 3), 16)
  const bgG = parseInt(bgColor.slice(3, 5), 16)
  const bgB = parseInt(bgColor.slice(5, 7), 16)

  // QR has 33 modules for version 3 (our target). At 600px = ~18px per module
  const moduleSize = size / 33
  
  // ✅ FIX: Protect ALL critical zones, not just corner squares
  function isCriticalZone(x: number, y: number): boolean {
    const col = Math.floor(x / moduleSize)
    const row = Math.floor(y / moduleSize)
    const maxCol = 32

    // Finder patterns + separators (7+1 = 8 modules from each corner)
    const fpSize = 8
    const inFinderTL = col < fpSize && row < fpSize
    const inFinderTR = col > maxCol - fpSize && row < fpSize
    const inFinderBL = col < fpSize && row > maxCol - fpSize

    // ✅ Timing patterns (row 6 and col 6 — the dotted lines between finders)
    const inTimingRow = row === 6
    const inTimingCol = col === 6

    // ✅ Format info strips (2 modules wide around each finder)
    const inFormatTL = (col < 9 && row < 9)
    const inFormatTR = (col > maxCol - 9 && row < 9)
    const inFormatBL = (col < 9 && row > maxCol - 9)

    // ✅ Dark module (always black, required)
    const isDarkModule = col === 8 && row === maxCol - 7

    return inFinderTL || inFinderTR || inFinderBL ||
           inTimingRow || inTimingCol ||
           inFormatTL || inFormatTR || inFormatBL ||
           isDarkModule
  }

  for (let i = 0; i < size * size; i++) {
    const x = i % size
    const y = Math.floor(i / size)
    const maskVal = maskData.data[i * 4]

    if (maskVal > 128 || isCriticalZone(x, y)) {
      output.data[i * 4]     = qrData.data[i * 4]
      output.data[i * 4 + 1] = qrData.data[i * 4 + 1]
      output.data[i * 4 + 2] = qrData.data[i * 4 + 2]
      output.data[i * 4 + 3] = 255
    } else {
      output.data[i * 4]     = bgR
      output.data[i * 4 + 1] = bgG
      output.data[i * 4 + 2] = bgB
      output.data[i * 4 + 3] = 255
    }
  }

  return output
}
