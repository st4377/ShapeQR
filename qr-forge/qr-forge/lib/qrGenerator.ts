// lib/qrGenerator.ts
// Generates QR code matrix and renders to canvas

import QRCode from 'qrcode'

export interface QROptions {
  data: string
  size: number
  qrColor: string
  bgColor: string
}

/**
 * Renders a high-quality QR code to a new OffscreenCanvas (or regular canvas).
 * Uses Error Correction Level H (30% redundancy) for maximum mask tolerance.
 */
export async function renderQRToCanvas(options: QROptions): Promise<HTMLCanvasElement> {
  const { data, size, qrColor, bgColor } = options

  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size

  await QRCode.toCanvas(canvas, data, {
    width: size,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: qrColor,
      light: bgColor,
    },
  })

  return canvas
}

/**
 * Get QR as raw data URL (for fallback/preview)
 */
export async function getQRDataUrl(data: string, size: number): Promise<string> {
  return QRCode.toDataURL(data, {
    width: size,
    margin: 2,
    errorCorrectionLevel: 'H',
  })
}
