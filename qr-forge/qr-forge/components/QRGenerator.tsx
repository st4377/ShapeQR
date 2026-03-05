'use client'

import { useState, useRef, useCallback } from 'react'
import { renderQRToCanvas } from '@/lib/qrGenerator'
import { generateShapeMask, applyMaskToQR, ShapeConfig, PresetShape } from '@/lib/shapeMask'
import ImageUploader from './ImageUploader'
import QRPreview from './QRPreview'

const PRESET_SHAPES: { label: string; type: PresetShape }[] = [
  { label: '★ Star', type: 'star' },
  { label: '♥ Heart', type: 'heart' },
  { label: '⬡ Hex', type: 'hexagon' },
  { label: '◆ Diamond', type: 'diamond' },
  { label: '▲ Triangle', type: 'triangle' },
  { label: '⬤ Circle', type: 'circle' },
  { label: '⛉ Shield', type: 'shield' },
  { label: '➤ Arrow', type: 'arrow' },
]

const FONTS = ['Impact', 'Arial Black', 'Georgia', 'Courier New', 'Verdana', 'Trebuchet MS']

const COLOR_PRESETS: [string, string][] = [
  ['#00ffb4', '#06060f'],
  ['#ff4d6d', '#0f0008'],
  ['#ffd60a', '#0f0a00'],
  ['#7c4dff', '#08000f'],
  ['#00b4ff', '#00080f'],
  ['#ffffff', '#1a1a2e'],
  ['#ff6b00', '#100500'],
  ['#00ff88', '#001a0d'],
]

const QR_SIZE = 800 // was 600 — more pixels = more reliable masking

type ShapeMode = 'text' | 'preset' | 'image'

export default function QRGenerator() {
  // Data
  const [url, setUrl] = useState('')

  // Shape
  const [shapeMode, setShapeMode] = useState<ShapeMode>('text')
  const [shapeText, setShapeText] = useState('')
  const [font, setFont] = useState('Impact')
  const [selectedPreset, setSelectedPreset] = useState<PresetShape>('star')
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null)
  const [imageThreshold, setImageThreshold] = useState(128)
  const [imageInvert, setImageInvert] = useState(false)

  // Colors
  const [qrColor, setQrColor] = useState('#00ffb4')
  const [bgColor, setBgColor] = useState('#06060f')

  // State
  const [generating, setGenerating] = useState(false)
  const [generated, setGenerated] = useState(false)
  const [error, setError] = useState('')
  const [scanStatus, setScanStatus] = useState<'success' | 'warning' | null>(null)

  const previewCanvasRef = useRef<HTMLCanvasElement>(null)
  const hiddenCanvasRef = useRef<HTMLCanvasElement>(null)

  const resetGenerated = () => { setGenerated(false); setScanStatus(null) }

  const validate = (): string | null => {
    if (!url.trim()) return 'Enter a URL, email, or any text to encode'
    if (shapeMode === 'text' && !shapeText.trim()) return 'Enter a word or name for the shape'
    if (shapeMode === 'image' && !imageDataUrl) return 'Upload a logo or image to use as shape'
    return null
  }

  const generate = useCallback(async () => {
    const validErr = validate()
    if (validErr) { setError(validErr); return }
    setError('')
    setGenerating(true)
    setScanStatus(null)

    try {
      // 1. Build shape config
      const shapeConfig: ShapeConfig =
        shapeMode === 'text'
          ? { type: 'text', text: shapeText, font }
          : shapeMode === 'preset'
          ? { type: 'preset', preset: selectedPreset }
          : { type: 'image', imageDataUrl: imageDataUrl!, imageThreshold, invertImage: imageInvert }

      // 2. Generate base QR canvas
      const qrCanvas = await renderQRToCanvas({
        data: url.trim(),
        size: QR_SIZE,
        qrColor,
        bgColor,
      })

      // 3. Generate shape mask
      const maskData = await generateShapeMask(shapeConfig, QR_SIZE)

      // 4. Apply mask to QR
      const maskedData = applyMaskToQR(qrCanvas, maskData, bgColor, QR_SIZE)
        // Coverage check
        const visiblePixels = maskData.data.filter((v, i) => i % 4 === 0 && v > 128).length
        const totalPixels = QR_SIZE * QR_SIZE
        const coverage = visiblePixels / totalPixels
        // ✅ Less than 35% coverage = likely won't scan
        setScanStatus(coverage < 0.35 ? 'warning' : 'success')

      // 5. Render to preview canvas
      const preview = previewCanvasRef.current!
      preview.width = QR_SIZE
      preview.height = QR_SIZE
      preview.getContext('2d')!.putImageData(maskedData, 0, 0)

      // Also store in hidden canvas for download
      const hidden = hiddenCanvasRef.current!
      hidden.width = QR_SIZE
      hidden.height = QR_SIZE
      hidden.getContext('2d')!.putImageData(maskedData, 0, 0)

      setGenerated(true)

      // Scan status heuristic: image shapes are more complex
      setScanStatus(shapeMode === 'image' ? 'warning' : 'success')
    } catch (err) {
      console.error(err)
      setError('Something went wrong. Please try again.')
    } finally {
      setGenerating(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, shapeMode, shapeText, font, selectedPreset, imageDataUrl, imageThreshold, imageInvert, qrColor, bgColor])

  const handleDownload = () => {
    const canvas = hiddenCanvasRef.current!
    const link = document.createElement('a')
    const name = shapeMode === 'text' ? shapeText.trim().toLowerCase() || 'qr' : shapeMode === 'preset' ? selectedPreset : 'logo-qr'
    link.download = `qrforge-${name}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  const hexToRgb = (hex: string) => `${parseInt(hex.slice(1,3),16)}, ${parseInt(hex.slice(3,5),16)}, ${parseInt(hex.slice(5,7),16)}`

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 420px', gap: 28, alignItems: 'start' }}>

      {/* ── LEFT COLUMN ─────────────────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

        {/* STEP 1 — Data */}
        <Card>
          <StepLabel num="01" label="WHAT TO ENCODE" />
          <input
            value={url}
            onChange={e => { setUrl(e.target.value); resetGenerated() }}
            placeholder="https://yourwebsite.com · mailto:you@email.com · Any text..."
            style={inputStyle}
          />
          <div style={{ marginTop: 10, display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            {[
              'https://github.com/username',
              'mailto:hello@email.com',
              'https://linkedin.com/in/you',
              'tel:+1234567890',
            ].map(s => (
              <button key={s} onClick={() => { setUrl(s); resetGenerated() }} style={chipStyle}>
                {s}
              </button>
            ))}
          </div>
        </Card>

        {/* STEP 2 — Shape */}
        <Card>
          <StepLabel num="02" label="SHAPE YOUR QR" />

          {/* Mode Switcher */}
          <div style={{ display: 'flex', gap: 4, background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: 4, marginBottom: 18 }}>
            {([
              { v: 'text' as ShapeMode, l: '✏ Text / Name' },
              { v: 'preset' as ShapeMode, l: '◈ Preset Shape' },
              { v: 'image' as ShapeMode, l: '⬆ Logo / Image' },
            ]).map(({ v, l }) => (
              <button key={v} onClick={() => { setShapeMode(v); resetGenerated() }}
                style={{
                  flex: 1, padding: '8px 12px', borderRadius: 6, border: '1px solid',
                  borderColor: shapeMode === v ? 'rgba(0,255,180,0.3)' : 'transparent',
                  background: shapeMode === v ? 'rgba(0,255,180,0.1)' : 'transparent',
                  color: shapeMode === v ? '#00ffb4' : 'rgba(255,255,255,0.35)',
                  cursor: 'pointer', fontSize: 12, fontWeight: 700,
                  letterSpacing: '0.04em', fontFamily: 'Courier New, monospace',
                  transition: 'all 0.15s',
                }}>
                {l}
              </button>
            ))}
          </div>

          {/* Text Mode */}
          {shapeMode === 'text' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <input
                value={shapeText}
                onChange={e => { setShapeText(e.target.value.toUpperCase().slice(0, 10)); resetGenerated() }}
                placeholder="YOUR NAME OR WORD..."
                maxLength={10}
                style={{
                  ...inputStyle,
                  fontSize: 26, fontFamily: font, fontWeight: 900,
                  textAlign: 'center', letterSpacing: '0.08em',
                }}
              />
              <div>
                <div style={labelStyle}>FONT STYLE</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                  {FONTS.map(f => (
                    <button key={f} onClick={() => { setFont(f); resetGenerated() }}
                      style={{
                        ...chipStyle,
                        fontFamily: f,
                        background: font === f ? 'rgba(0,255,180,0.1)' : 'rgba(255,255,255,0.03)',
                        borderColor: font === f ? 'rgba(0,255,180,0.35)' : 'rgba(255,255,255,0.07)',
                        color: font === f ? '#00ffb4' : 'rgba(255,255,255,0.4)',
                      }}>
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Preset Mode */}
          {shapeMode === 'preset' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
              {PRESET_SHAPES.map(s => (
                <button key={s.type} onClick={() => { setSelectedPreset(s.type); resetGenerated() }}
                  style={{
                    padding: '14px 8px', borderRadius: 8, border: '1px solid',
                    borderColor: selectedPreset === s.type ? 'rgba(0,255,180,0.5)' : 'rgba(255,255,255,0.07)',
                    background: selectedPreset === s.type ? 'rgba(0,255,180,0.1)' : 'rgba(255,255,255,0.02)',
                    color: selectedPreset === s.type ? '#00ffb4' : 'rgba(255,255,255,0.4)',
                    cursor: 'pointer', fontFamily: 'Courier New, monospace',
                    fontSize: 12, fontWeight: 700, letterSpacing: '0.03em',
                    transition: 'all 0.15s',
                  }}>
                  {s.label}
                </button>
              ))}
            </div>
          )}

          {/* Image Mode */}
          {shapeMode === 'image' && (
            <ImageUploader
              imageDataUrl={imageDataUrl}
              threshold={imageThreshold}
              invert={imageInvert}
              onImageChange={v => { setImageDataUrl(v); resetGenerated() }}
              onThresholdChange={v => { setImageThreshold(v); resetGenerated() }}
              onInvertChange={v => { setImageInvert(v); resetGenerated() }}
            />
          )}
        </Card>

        {/* STEP 3 — Colors */}
        <Card>
          <StepLabel num="03" label="COLORS" />
          <div style={{ display: 'flex', gap: 14, marginBottom: 14 }}>
            <ColorInput label="QR COLOR" value={qrColor} onChange={v => { setQrColor(v); resetGenerated() }} />
            <ColorInput label="BACKGROUND" value={bgColor} onChange={v => { setBgColor(v); resetGenerated() }} />
          </div>
          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            {COLOR_PRESETS.map(([qr, bg]) => (
              <button key={qr+bg} onClick={() => { setQrColor(qr); setBgColor(bg); resetGenerated() }}
                style={{
                  width: 34, height: 34, borderRadius: 6, cursor: 'pointer',
                  border: qrColor === qr && bgColor === bg ? '2px solid rgba(255,255,255,0.6)' : '2px solid rgba(255,255,255,0.08)',
                  background: `linear-gradient(135deg, ${qr} 50%, ${bg} 50%)`,
                  transition: 'transform 0.15s, border-color 0.15s',
                }}
                onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.2)')}
                onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
              />
            ))}
          </div>
        </Card>

        {/* Generate CTA */}
        <button
          onClick={generate}
          disabled={generating}
          style={{
            padding: '18px', borderRadius: 10, fontSize: 14, fontWeight: 700,
            letterSpacing: '0.2em', fontFamily: 'Courier New, monospace',
            cursor: generating ? 'not-allowed' : 'pointer',
            background: generating
              ? 'rgba(0,255,180,0.04)'
              : 'linear-gradient(135deg, rgba(0,255,180,0.18), rgba(124,77,255,0.18))',
            border: `1px solid ${generating ? 'rgba(0,255,180,0.08)' : 'rgba(0,255,180,0.35)'}`,
            color: generating ? 'rgba(0,255,180,0.25)' : '#00ffb4',
            boxShadow: generating ? 'none' : '0 0 30px rgba(0,255,180,0.1)',
            transition: 'all 0.2s',
          }}
        >
          {generating ? '⟳ GENERATING...' : '◈ GENERATE SHAPED QR CODE'}
        </button>

        {error && (
          <div style={{
            padding: '12px 16px', borderRadius: 8,
            background: 'rgba(255,77,77,0.08)', border: '1px solid rgba(255,77,77,0.2)',
            color: '#ff8080', fontSize: 13,
          }}>
            ⚠ {error}
          </div>
        )}
      </div>

      {/* ── RIGHT COLUMN ─────────────────────────────────────── */}
      <div style={{ position: 'sticky', top: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Card>
          <StepLabel num="⊡" label="PREVIEW" />
          <QRPreview
            generated={generated}
            generating={generating}
            scanStatus={scanStatus}
            bgColor={bgColor}
            qrColor={qrColor}
            onDownload={handleDownload}
            canvasRef={previewCanvasRef}
            hiddenCanvasRef={hiddenCanvasRef}
          />
        </Card>

        {/* How it works */}
        <Card>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.2)', letterSpacing: '0.2em', marginBottom: 14 }}>HOW IT WORKS</div>
          {[
            ['ECC Level H', '30% error correction — still scans when partially masked'],
            ['Shape Masking', 'QR modules rendered only inside your shape boundary'],
            ['Protected Zones', '3 finder corner squares always preserved for scanning'],
            ['Image Mode', 'Converts your logo to a pixel mask via brightness threshold'],
          ].map(([t, d]) => (
            <div key={t} style={{ display: 'flex', gap: 10, marginBottom: 11 }}>
              <div style={{ color: '#00ffb4', fontSize: 12, marginTop: 1, flexShrink: 0 }}>◈</div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.55)', letterSpacing: '0.04em' }}>{t}</div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.22)', marginTop: 2, lineHeight: 1.5 }}>{d}</div>
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  )
}

// ── Sub-components ──────────────────────────────────────────

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.02)',
      border: '1px solid rgba(255,255,255,0.06)',
      borderRadius: 12, padding: 22,
    }}>
      {children}
    </div>
  )
}

function StepLabel({ num, label }: { num: string; label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
      <div style={{
        width: 22, height: 22, borderRadius: 4,
        background: 'rgba(0,255,180,0.08)', border: '1px solid rgba(0,255,180,0.18)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 9, color: '#00ffb4', fontWeight: 700, flexShrink: 0,
      }}>{num}</div>
      <div style={{ fontSize: 10, letterSpacing: '0.28em', color: 'rgba(255,255,255,0.3)', fontWeight: 700 }}>{label}</div>
    </div>
  )
}

function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div style={{ flex: 1 }}>
      <div style={labelStyle}>{label}</div>
      <label style={{
        display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', marginTop: 6,
        background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: 8, padding: '9px 13px',
      }}>
        <div style={{ width: 20, height: 20, borderRadius: 4, background: value, border: '2px solid rgba(255,255,255,0.15)', flexShrink: 0 }} />
        <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', letterSpacing: '0.05em' }}>{value.toUpperCase()}</span>
        <input type="color" value={value} onChange={e => onChange(e.target.value)} style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }} />
      </label>
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '11px 15px', borderRadius: 8, fontSize: 14,
  border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.04)',
  color: '#fff', fontFamily: 'Courier New, monospace', outline: 'none',
  boxSizing: 'border-box', letterSpacing: '0.02em', transition: 'border-color 0.2s',
}

const chipStyle: React.CSSProperties = {
  padding: '5px 10px', borderRadius: 5,
  border: '1px solid rgba(255,255,255,0.07)',
  background: 'rgba(255,255,255,0.03)',
  color: 'rgba(255,255,255,0.35)', cursor: 'pointer',
  fontSize: 10, fontFamily: 'Courier New, monospace', letterSpacing: '0.03em',
}

const labelStyle: React.CSSProperties = {
  fontSize: 10, letterSpacing: '0.22em', color: 'rgba(255,255,255,0.25)', fontWeight: 700,
}
