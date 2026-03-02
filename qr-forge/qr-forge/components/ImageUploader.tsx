'use client'

import { useState, useRef, useCallback } from 'react'
import { Upload, X, Sliders, RefreshCw, ImageIcon } from 'lucide-react'

interface ImageUploaderProps {
  imageDataUrl: string | null
  threshold: number
  invert: boolean
  onImageChange: (dataUrl: string | null) => void
  onThresholdChange: (val: number) => void
  onInvertChange: (val: boolean) => void
}

export default function ImageUploader({
  imageDataUrl,
  threshold,
  invert,
  onImageChange,
  onThresholdChange,
  onInvertChange,
}: ImageUploaderProps) {
  const [dragging, setDragging] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const processFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = (e) => {
      onImageChange(e.target?.result as string)
    }
    reader.readAsDataURL(file)
  }, [onImageChange])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) processFile(file)
  }, [processFile])

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) processFile(file)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Upload Zone */}
      {!imageDataUrl ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
          className={dragging ? 'drag-active' : ''}
          style={{
            border: `2px dashed ${dragging ? 'rgba(0,255,180,0.6)' : 'rgba(255,255,255,0.12)'}`,
            borderRadius: 12,
            padding: '36px 24px',
            textAlign: 'center',
            cursor: 'pointer',
            background: dragging ? 'rgba(0,255,180,0.05)' : 'rgba(255,255,255,0.02)',
            transition: 'all 0.2s',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 52, height: 52, borderRadius: 12,
              background: 'rgba(0,255,180,0.08)',
              border: '1px solid rgba(0,255,180,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Upload size={22} color="#00ffb4" />
            </div>
            <div>
              <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: 700, letterSpacing: '0.05em' }}>
                DROP YOUR LOGO / IMAGE
              </div>
              <div style={{ color: 'rgba(255,255,255,0.25)', fontSize: 11, marginTop: 4, letterSpacing: '0.1em' }}>
                PNG, JPG, SVG · Works best with high-contrast images
              </div>
            </div>
            <div style={{
              padding: '8px 20px', borderRadius: 6,
              background: 'rgba(0,255,180,0.08)',
              border: '1px solid rgba(0,255,180,0.2)',
              color: '#00ffb4', fontSize: 12, letterSpacing: '0.15em',
            }}>
              BROWSE FILES
            </div>
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFileInput} style={{ display: 'none' }} />
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          {/* Image preview */}
          <div style={{
            width: 80, height: 80, borderRadius: 10, overflow: 'hidden', flexShrink: 0,
            border: '1px solid rgba(255,255,255,0.1)',
            background: '#fff',
          }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageDataUrl} alt="Shape mask" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, letterSpacing: '0.1em', display: 'flex', alignItems: 'center', gap: 6 }}>
                <ImageIcon size={13} />
                LOGO UPLOADED
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  onClick={() => fileRef.current?.click()}
                  style={iconBtnStyle}
                  title="Replace image"
                >
                  <RefreshCw size={13} />
                </button>
                <button
                  onClick={() => onImageChange(null)}
                  style={iconBtnStyle}
                  title="Remove image"
                >
                  <X size={13} />
                </button>
              </div>
            </div>

            {/* Quick invert toggle */}
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                onClick={() => onInvertChange(false)}
                style={{
                  ...toggleBtnStyle,
                  background: !invert ? 'rgba(0,255,180,0.12)' : 'rgba(255,255,255,0.04)',
                  borderColor: !invert ? 'rgba(0,255,180,0.3)' : 'rgba(255,255,255,0.08)',
                  color: !invert ? '#00ffb4' : 'rgba(255,255,255,0.35)',
                }}
              >
                Light BG
              </button>
              <button
                onClick={() => onInvertChange(true)}
                style={{
                  ...toggleBtnStyle,
                  background: invert ? 'rgba(0,255,180,0.12)' : 'rgba(255,255,255,0.04)',
                  borderColor: invert ? 'rgba(0,255,180,0.3)' : 'rgba(255,255,255,0.08)',
                  color: invert ? '#00ffb4' : 'rgba(255,255,255,0.35)',
                }}
              >
                Dark BG
              </button>
              <button
                onClick={() => setShowAdvanced(v => !v)}
                style={{
                  ...toggleBtnStyle,
                  background: showAdvanced ? 'rgba(124,77,255,0.12)' : 'rgba(255,255,255,0.04)',
                  borderColor: showAdvanced ? 'rgba(124,77,255,0.3)' : 'rgba(255,255,255,0.08)',
                  color: showAdvanced ? '#b38dff' : 'rgba(255,255,255,0.35)',
                  gap: 4
                }}
              >
                <Sliders size={11} /> ADV
              </button>
            </div>

            {/* Advanced: threshold slider */}
            {showAdvanced && (
              <div style={{ padding: '10px 0', animation: 'fade-up 0.2s ease' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.15em' }}>THRESHOLD</span>
                  <span style={{ fontSize: 11, color: '#00ffb4' }}>{threshold}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={255}
                  value={threshold}
                  onChange={e => onThresholdChange(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#00ffb4' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 3 }}>
                  <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.2)' }}>darker shapes</span>
                  <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.2)' }}>lighter shapes</span>
                </div>
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFileInput} style={{ display: 'none' }} />
        </div>
      )}

      {/* Tips */}
      <div style={{ padding: '10px 14px', borderRadius: 8, background: 'rgba(124,77,255,0.06)', border: '1px solid rgba(124,77,255,0.12)' }}>
        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.1em', lineHeight: 1.7 }}>
          💡 <strong style={{ color: 'rgba(255,255,255,0.4)' }}>PRO TIPS:</strong><br />
          · Use <strong style={{ color: 'rgba(124,77,255,0.7)' }}>high-contrast</strong> logos (black on white)<br />
          · <strong style={{ color: 'rgba(124,77,255,0.7)' }}>Silhouettes</strong> work better than detailed photos<br />
          · Logos with <strong style={{ color: 'rgba(124,77,255,0.7)' }}>transparent backgrounds</strong> are ideal<br />
          · Toggle <strong style={{ color: 'rgba(124,77,255,0.7)' }}>Light/Dark BG</strong> to match your logo style
        </div>
      </div>
    </div>
  )
}

const iconBtnStyle: React.CSSProperties = {
  width: 28, height: 28, borderRadius: 6, border: '1px solid rgba(255,255,255,0.08)',
  background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.4)',
  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
}

const toggleBtnStyle: React.CSSProperties = {
  padding: '5px 10px', borderRadius: 5, border: '1px solid',
  cursor: 'pointer', fontSize: 11, fontFamily: 'Courier New, monospace',
  letterSpacing: '0.05em', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4,
  transition: 'all 0.15s',
}
