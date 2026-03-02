'use client'

import dynamic from 'next/dynamic'

// Load QR generator client-side only (uses browser Canvas API)
const QRGenerator = dynamic(() => import('@/components/QRGenerator'), { ssr: false })

export default function Home() {
  return (
    <main style={{ minHeight: '100vh', background: '#06060f', position: 'relative', overflow: 'hidden' }}>
      {/* Grid background */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
        backgroundImage: `
          linear-gradient(rgba(0,255,180,0.025) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0,255,180,0.025) 1px, transparent 1px)
        `,
        backgroundSize: '44px 44px',
      }} />

      {/* Glow orbs */}
      <div style={{
        position: 'fixed', top: '-25%', left: '-15%', width: '70%', height: '70%',
        background: 'radial-gradient(circle, rgba(0,255,180,0.05) 0%, transparent 65%)',
        pointerEvents: 'none', zIndex: 0,
      }} />
      <div style={{
        position: 'fixed', bottom: '-25%', right: '-15%', width: '70%', height: '70%',
        background: 'radial-gradient(circle, rgba(124,77,255,0.05) 0%, transparent 65%)',
        pointerEvents: 'none', zIndex: 0,
      }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1120, margin: '0 auto', padding: '40px 24px 80px' }}>

        {/* ── NAV ─────────────────────────────── */}
        <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 56 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: 'linear-gradient(135deg, rgba(0,255,180,0.2), rgba(124,77,255,0.2))',
              border: '1px solid rgba(0,255,180,0.25)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, color: '#00ffb4',
            }}>◈</div>
            <span style={{ fontFamily: 'Impact, sans-serif', fontSize: 20, letterSpacing: '0.05em', color: '#fff' }}>
              QR<span style={{ color: '#00ffb4' }}>FORGE</span>
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{
              padding: '5px 14px', borderRadius: 20,
              background: 'rgba(0,255,180,0.06)', border: '1px solid rgba(0,255,180,0.15)',
              fontSize: 11, color: 'rgba(0,255,180,0.7)', letterSpacing: '0.15em',
            }}>
              BETA v0.1
            </div>
          </div>
        </nav>

        {/* ── HERO ─────────────────────────────── */}
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <div style={{
            display: 'inline-block', marginBottom: 20,
            padding: '4px 16px', borderRadius: 20,
            background: 'rgba(0,255,180,0.06)', border: '1px solid rgba(0,255,180,0.15)',
            fontSize: 11, color: 'rgba(0,255,180,0.6)', letterSpacing: '0.3em',
          }}>
            QR CODES · REIMAGINED
          </div>

          <h1 style={{
            fontFamily: 'Impact, sans-serif',
            fontSize: 'clamp(40px, 8vw, 82px)',
            fontWeight: 900, margin: '0 0 16px',
            lineHeight: 1,
            background: 'linear-gradient(135deg, #ffffff 0%, #00ffb4 45%, #7c4dff 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.02em',
          }}>
            SHAPE YOUR QR
          </h1>

          <p style={{
            color: 'rgba(255,255,255,0.35)', fontSize: 15,
            letterSpacing: '0.08em', maxWidth: 520, margin: '0 auto',
            lineHeight: 1.7,
          }}>
            Generate QR codes shaped like your <strong style={{ color: 'rgba(255,255,255,0.55)' }}>name</strong>,{' '}
            <strong style={{ color: 'rgba(255,255,255,0.55)' }}>logo</strong>, or{' '}
            <strong style={{ color: 'rgba(255,255,255,0.55)' }}>any design</strong>.
            Fully scannable. Infinitely customizable.
          </p>

          {/* Stats */}
          <div style={{ display: 'flex', gap: 28, justifyContent: 'center', marginTop: 28, flexWrap: 'wrap' }}>
            {[
              ['3 SHAPE MODES', 'Text · Preset · Image'],
              ['ECC LEVEL H', '30% error tolerance'],
              ['FREE TO USE', 'No signup required'],
            ].map(([title, sub]) => (
              <div key={title} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#00ffb4', letterSpacing: '0.15em' }}>{title}</div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', marginTop: 3, letterSpacing: '0.08em' }}>{sub}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── GENERATOR ─────────────────────────── */}
        <QRGenerator />

        {/* ── FOOTER ─────────────────────────────── */}
        <footer style={{ marginTop: 80, textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: 32 }}>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.15)', letterSpacing: '0.15em' }}>
            ◈ QRFORGE · BUILT WITH NEXT.JS 14 · FREE & OPEN SOURCE
          </div>
        </footer>
      </div>
    </main>
  )
}
