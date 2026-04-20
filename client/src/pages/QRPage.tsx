import { useEffect, useRef } from 'react'
import Logo from '../components/Logo'

function useWakeLock() {
  const wakeLock = useRef<WakeLockSentinel | null>(null)
  useEffect(() => {
    if (!('wakeLock' in navigator)) return
    const acquire = async () => {
      try { wakeLock.current = await navigator.wakeLock.request('screen') } catch {}
    }
    acquire()
    const reacquire = () => { if (document.visibilityState === 'visible') acquire() }
    document.addEventListener('visibilitychange', reacquire)
    return () => {
      document.removeEventListener('visibilitychange', reacquire)
      wakeLock.current?.release()
    }
  }, [])
}

export default function QRPage() {
  useWakeLock()

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '24px',
    }}>
      <div style={{
        width: '100%', maxWidth: '420px',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', textAlign: 'center',
      }}>

        <Logo />

        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '7px',
          padding: '3px 10px', marginTop: '28px',
          background: 'hsl(25 85% 58% / 0.07)',
          border: '1px solid hsl(25 85% 58% / 0.18)',
          borderRadius: '100px',
        }}>
          <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'var(--copper)', flexShrink: 0 }} />
          <span style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '10px', fontWeight: 500,
            color: 'var(--copper)', letterSpacing: '1.5px', textTransform: 'uppercase',
          }}>
            Interest Survey
          </span>
        </div>

        <h1 style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: 'clamp(24px, 5vw, 36px)', fontWeight: 700,
          letterSpacing: '-0.03em', color: 'var(--text)',
          marginTop: '20px', lineHeight: 1.2,
        }}>
          Scan to share your<br />
          <span style={{ color: 'var(--copper)' }}>perspective</span>
        </h1>

        <p style={{
          fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.6,
          marginTop: '8px', maxWidth: '320px',
        }}>
          Point your phone camera at the QR code below to open the survey.
        </p>

        <div style={{
          marginTop: '32px',
          background: '#ffffff',
          borderRadius: '20px',
          padding: 'clamp(16px, 4vw, 28px)',
          boxShadow: '0 0 60px hsl(25 85% 58% / 0.08), 0 0 0 1px hsl(217 18% 24%)',
        }}>
          <img
            src="/qrcode.png"
            alt="Scan to open survey"
            style={{
              width: 'clamp(180px, 40vw, 260px)',
              height: 'clamp(180px, 40vw, 260px)',
              objectFit: 'contain',
              display: 'block',
            }}
          />
        </div>

        <p style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '11px', color: 'var(--text-dim)',
          letterSpacing: '0.5px', marginTop: '24px',
        }}>
          survey.tiqworld.com
        </p>

        <p style={{
          fontSize: '12px', color: 'var(--text-dim)',
          marginTop: '8px', lineHeight: 1.5,
        }}>
          3 steps · ~2 minutes · no login required
        </p>

      </div>
    </div>
  )
}
