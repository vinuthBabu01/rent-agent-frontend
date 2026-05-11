import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const BEDROOMS = [
  { label: 'Any', value: '' },
  { label: 'Studio', value: 'studio' },
  { label: '1', value: '1' },
  { label: '2', value: '2' },
  { label: '3', value: '3' },
  { label: '4+', value: '4+' },
]

const BATHROOMS = [
  { label: 'Any', value: '' },
  { label: '1', value: '1' },
  { label: '2', value: '2' },
  { label: '3+', value: '3+' },
]

export default function SearchPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [city, setCity] = useState('')
  const [area, setArea] = useState('')
  const [pincode, setPincode] = useState('')
  const [minBudget, setMinBudget] = useState('')
  const [maxBudget, setMaxBudget] = useState('')
  const [bedrooms, setBedrooms] = useState('')
  const [bathrooms, setBathrooms] = useState('')
  const [petFriendly, setPetFriendly] = useState(false)
  const [parking, setParking] = useState(false)
  const [utilities, setUtilities] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002'
      const res = await fetch(`${API_URL}/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          city,
          area,
          pincode,
          minBudget: Number(minBudget),
          maxBudget: Number(maxBudget),
          bedrooms,
          bathrooms,
          petFriendly,
          parking,
          utilities,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      navigate(`/status/${data.sessionId}`)
    } catch (err: any) {
      setError(err.message || 'Something went wrong')
      setLoading(false)
    }
  }

  const f = 'system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif'

  return (
    <div className="ra-page" style={{ fontFamily: f, height: '100vh', background: '#fff', overflow: 'hidden' }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        .ra-input:focus { border-color: #6366f1 !important; background: #fff !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.08) !important; }
        .ra-pill-active { background: #18181b !important; color: #fff !important; border-color: #18181b !important; }
        .ra-pill:hover:not(.ra-pill-active) { border-color: #a1a1aa !important; color: #18181b !important; }
        .ra-toggle-on { background: #18181b !important; color: #fff !important; border-color: #18181b !important; }
        .ra-toggle:hover:not(.ra-toggle-on) { border-color: #a1a1aa !important; }
        .ra-btn:hover:not(:disabled) { background: #111 !important; }
        .ra-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        @media (max-width: 960px) {
          .ra-shell { flex-direction: column !important; height: auto !important; min-height: 100vh !important; }
          .ra-brand { width: 100% !important; min-height: auto !important; height: auto !important; position: relative !important; padding: 28px 24px !important; }
          .ra-form-wrap { overflow: visible !important; padding: 28px 20px 40px !important; }
          .ra-page { height: auto !important; overflow: auto !important; }
        }
        * { box-sizing: border-box; }
      `}</style>

      <div className="ra-shell" style={{ display: 'flex', height: '100vh' }}>
        <div className="ra-brand" style={{
          width: '42%', minHeight: '100vh', flexShrink: 0,
          background: 'linear-gradient(145deg, #0f0f14 0%, #1a1033 50%, #0f1729 100%)',
          display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          padding: '32px 40px', position: 'sticky', top: 0, height: '100vh',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
            </div>
            <span style={{ fontWeight: 700, fontSize: 17, color: '#fff', letterSpacing: '-0.5px' }}>RentAgent</span>
          </div>

          <div style={{ animation: 'fadeUp 0.6s ease both' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 20, padding: '5px 12px', marginBottom: 28 }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#818cf8', boxShadow: '0 0 6px #818cf8' }} />
              <span style={{ fontSize: 11, fontWeight: 600, color: '#a5b4fc', letterSpacing: '0.04em' }}>PERSISTENT SEARCH AGENT</span>
            </div>
            <h1 style={{ fontSize: 40, fontWeight: 800, color: '#fff', lineHeight: 1.05, letterSpacing: '-1.5px', margin: '0 0 18px' }}>
              Keep looking<br />
              for the right home.<br />
              <span style={{ color: '#818cf8' }}>Even after you leave.</span>
            </h1>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', lineHeight: 1.65, maxWidth: 320 }}>
              RentAgent plans the search, checks trusted sources first, widens the hunt when needed, and keeps monitoring for 5 days.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 0, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 28 }}>
            {[
              { n: '5 days', label: 'Search stays active' },
              { n: '12h', label: 'Between fresh checks' },
              { n: '1/day', label: 'New search per email' },
            ].map((s, i) => (
              <div key={i} style={{ flex: 1, paddingRight: 16 }}>
                <p style={{ fontSize: 22, fontWeight: 800, color: '#fff', margin: '0 0 4px', letterSpacing: '-0.5px' }}>{s.n}</p>
                <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', margin: 0 }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="ra-form-wrap" style={{ flex: 1, overflowY: 'auto', background: '#fafafa', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '28px 32px' }}>
          <div style={{ width: '100%', maxWidth: 540, animation: 'fadeUp 0.5s 0.1s ease both', opacity: 0 }}>
            <h2 style={{ fontSize: 22, fontWeight: 700, color: '#18181b', letterSpacing: '-0.5px', margin: '0 0 6px' }}>Start a persistent rental search</h2>
            <p style={{ fontSize: 14, color: '#71717a', margin: '0 0 20px', lineHeight: 1.6 }}>
              We&apos;ll search now, then keep checking every 12 hours for 5 days. Only one new search can be started per email each day.
            </p>

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: 18 }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#71717a', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>Contact</label>
                <input
                  className="ra-input"
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  style={{ background: '#fff', border: '1.5px solid #e4e4e7', borderRadius: 12, padding: '12px 14px', fontSize: 14, color: '#18181b', outline: 'none', width: '100%', transition: 'all 0.15s' }}
                />
              </div>

              <div style={{ marginBottom: 18 }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#71717a', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>Location</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
                  <input className="ra-input" type="text" placeholder="City" value={city} onChange={e => setCity(e.target.value)} required
                    style={{ background: '#fff', border: '1.5px solid #e4e4e7', borderRadius: 12, padding: '12px 14px', fontSize: 14, color: '#18181b', outline: 'none', width: '100%', transition: 'all 0.15s' }} />
                  <input className="ra-input" type="text" placeholder="Neighborhood" value={area} onChange={e => setArea(e.target.value)} required
                    style={{ background: '#fff', border: '1.5px solid #e4e4e7', borderRadius: 12, padding: '12px 14px', fontSize: 14, color: '#18181b', outline: 'none', width: '100%', transition: 'all 0.15s' }} />
                </div>
                <input className="ra-input" type="text" placeholder="Zip code (optional)" value={pincode} onChange={e => setPincode(e.target.value)}
                  style={{ background: '#fff', border: '1.5px solid #e4e4e7', borderRadius: 12, padding: '12px 14px', fontSize: 14, color: '#18181b', outline: 'none', width: '100%', transition: 'all 0.15s' }} />
              </div>

              <div style={{ marginBottom: 18 }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#71717a', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>Monthly budget</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {[
                    { ph: 'Min (e.g. 1200)', val: minBudget, set: setMinBudget },
                    { ph: 'Max (e.g. 2200)', val: maxBudget, set: setMaxBudget },
                  ].map(f => (
                    <div key={f.ph} style={{ position: 'relative' }}>
                      <span style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: '#a1a1aa', fontSize: 14, fontWeight: 600, pointerEvents: 'none', zIndex: 1 }}>$</span>
                      <input className="ra-input" type="number" placeholder={f.ph} value={f.val} onChange={e => f.set(e.target.value)} required
                        style={{ background: '#fff', border: '1.5px solid #e4e4e7', borderRadius: 12, padding: '12px 14px 12px 28px', fontSize: 14, color: '#18181b', outline: 'none', width: '100%', transition: 'all 0.15s' }} />
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 18 }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#71717a', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>Bedrooms</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {BEDROOMS.map(b => (
                    <button key={b.value} type="button" onClick={() => setBedrooms(b.value)}
                      className={`ra-pill${bedrooms === b.value ? ' ra-pill-active' : ''}`}
                      style={{ padding: '9px 18px', borderRadius: 10, fontSize: 13, fontWeight: 500, border: '1.5px solid #e4e4e7', background: '#fff', color: '#52525b', cursor: 'pointer', transition: 'all 0.15s' }}>
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 18 }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#71717a', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>Bathrooms</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {BATHROOMS.map(b => (
                    <button key={b.value} type="button" onClick={() => setBathrooms(b.value)}
                      className={`ra-pill${bathrooms === b.value ? ' ra-pill-active' : ''}`}
                      style={{ padding: '9px 18px', borderRadius: 10, fontSize: 13, fontWeight: 500, border: '1.5px solid #e4e4e7', background: '#fff', color: '#52525b', cursor: 'pointer', transition: 'all 0.15s' }}>
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 24 }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#71717a', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>Must-haves</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {[
                    { label: 'Pet Friendly', state: petFriendly, toggle: () => setPetFriendly(v => !v) },
                    { label: 'Parking', state: parking, toggle: () => setParking(v => !v) },
                    { label: 'Utilities', state: utilities, toggle: () => setUtilities(v => !v) },
                  ].map(a => (
                    <button key={a.label} type="button" onClick={a.toggle}
                      className={`ra-toggle${a.state ? ' ra-toggle-on' : ''}`}
                      style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 16px', borderRadius: 10, fontSize: 13, fontWeight: 500, border: '1.5px solid #e4e4e7', background: '#fff', color: '#52525b', cursor: 'pointer', transition: 'all 0.15s' }}>
                      <span style={{ width: 15, height: 15, borderRadius: 4, border: `1.5px solid ${a.state ? 'rgba(255,255,255,0.5)' : '#d4d4d8'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, background: a.state ? 'rgba(255,255,255,0.15)' : 'transparent' }}>
                        {a.state && <svg width="8" height="6" viewBox="0 0 8 6" fill="none"><path d="M1 3l2 2 4-4" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                      </span>
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div style={{ fontSize: 13, color: '#dc2626', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, padding: '11px 14px', marginBottom: 16 }}>
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading} className="ra-btn"
                style={{ width: '100%', background: '#18181b', color: '#fff', fontWeight: 700, fontSize: 15, padding: '15px', borderRadius: 14, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9, letterSpacing: '-0.2px', transition: 'background 0.15s', boxShadow: '0 2px 16px rgba(0,0,0,0.18)' }}>
                {loading ? (
                  <>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="2.5" strokeLinecap="round" style={{ animation: 'spin 0.7s linear infinite' }}>
                      <path d="M21 12a9 9 0 11-6.219-8.56"/>
                    </svg>
                    Launching search agent…
                  </>
                ) : (
                  <>
                    Start 5-day Search
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                    </svg>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
