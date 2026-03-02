'use client'

import { useEffect, useRef, forwardRef } from 'react'
import { Download, ScanLine, AlertTriangle, CheckCircle2 } from 'lucide-react'

interface QRPreviewProps {
  generated: boolean
  generating: boolean
  scanStatus: 'success' | 'warning' | null
  bgColor: string
  qrColor: string
  onDownload: () => void
  canvasRef: React.RefObject<HTMLCanvasElement>
  hiddenCanvasRef: React.RefObject<HTMLCanvasElement>
}

export default function QRPreview({
  generated,
  generating,
  scanStatus,
  bgColor,
  qrColor,
  onDownload,
  canvasRef,
  hiddenCanvasRef,
}: QRPreviewProps) {
  const hexToRgb = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    return `${r}, ${g}, ${b}`
  }

  return (
    <div>
      {/* Preview Box */}
      <div style={{
        position: 'relative',
        borderRadius: 12,
        overflow: 'hidden',
        background: bgColor,
        border: `1px solid rgba(${hexToRgb(qrColor)}, 0.2)`,
        boxShadow: generated ? `0 0 50px rgba(${hexToRgb(qrColor)}, 0.18)` : 'none',
        transition: 'all 0.5s',
        minHeight: 300,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        {/* Corner decorators */}
        {(['tl','tr','bl','br'] as const).map(pos => (
          <div key={pos} style={{
            position: 'absolute',
            width: 16, height: 16,
            borderColor: `rgba(${hexToRgb(qrColor)}, 0.3)`,
            borderStyle: 'solid',
            borderWidth: 0,
            top: pos.startsWith('t') ? 10 : 'auto',
            bottom: pos.startsWith('b') ? 10 : 'auto',
            left: pos.endsWith('l') ? 10 : 'auto',
            right: pos.endsWith('r') ? 10 : 'auto',
            borderTopWidth: pos.startsWith('t') ? 2 : 0,
            borderBottomWidth: pos.startsWith('b') ? 2 : 0,
            borderLeftWidth: pos.endsWith('l') ? 2 : 0,
            borderRightWidth: pos.endsWith('r') ? 2 : 0,
          }} />
        ))}

        {!generated && !generating && (
          <div style={{ textAlign: 'center', padding: 48 }}>
            <ScanLine size={40} color={`rgba(${hexToRgb(qrColor)}, 0.15)`} />
            <div style={{ color: `rgba(${hexToRgb(qrColor)}, 0.2)`, fontSize: 11, letterSpacing: '0.25em', marginTop: 12 }}>
              YOUR SHAPED QR<br />APPEARS HERE
            </div>
          </div>
        )}

        {generating && (
          <div style={{ textAlign: 'center', padding: 48 }}>
            <div className="spin-slow" style={{ display: 'inline-block', marginBottom: 12 }}>
              <ScanLine size={36} color={qrColor} />
            </div>
            <div style={{ color: qrColor, fontSize: 11, letterSpacing: '0.25em', opacity: 0.7 }}>
              SHAPING QR...
            </div>
          </div>
        )}

        <canvas
          ref={canvasRef}
          style={{ display: generated ? 'block' : 'none', width: '100%', height: 'auto' }}
        />
      </div>

      {/* Hidden generation canvas */}
      <canvas ref={hiddenCanvasRef} style={{ display: 'none' }} />

      {/* Status + Download */}
      {generated && (
        <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }} className="fade-up">
          {/* Scan status */}
          <div style={{
            padding: '10px 14px', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8,
            background: scanStatus === 'success' ? 'rgba(0,255,180,0.07)' : 'rgba(255,200,0,0.07)',
            border: `1px solid ${scanStatus === 'success' ? 'rgba(0,255,180,0.2)' : 'rgba(255,200,0,0.2)'}`,
          }}>
            {scanStatus === 'success'
              ? <CheckCircle2 size={14} color="#00ffb4" />
              : <AlertTriangle size={14} color="#ffc800" />
            }
            <span style={{
              fontSize: 11, letterSpacing: '0.1em',
              color: scanStatus === 'success' ? '#00ffb4' : '#ffc800',
            }}>
              {scanStatus === 'success'
                ? 'QR READY · SCAN WITH ANY CAMERA APP'
                : 'COMPLEX SHAPE — TEST SCAN BEFORE SHARING'
              }
            </span>
          </div>

          {/* Download button */}
          <button
            onClick={onDownload}
            style={{
              padding: '13px 20px', borderRadius: 8,
              border: '1px solid rgba(255,255,255,0.12)',
              background: 'rgba(255,255,255,0.05)',
              color: '#fff', fontSize: 13, fontWeight: 700,
              letterSpacing: '0.15em', fontFamily: 'Courier New, monospace',
              cursor: 'pointer', display: 'flex', alignItems: 'center',
              justifyContent: 'center', gap: 8, transition: 'all 0.2s',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.1)'
              ;(e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.22)'
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)'
              ;(e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.12)'
            }}
          >
            <Download size={15} />
            DOWNLOAD PNG
          </button>
        </div>
      )}
    </div>
  )
}
