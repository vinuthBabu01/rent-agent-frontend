import { useEffect, useState, useCallback, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002'
const f = 'system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif'

interface Reputation {
  score: number
  summary: string
}

interface Listing {
  fingerprint: string
  title: string
  url: string
  source: string
  price: string
  bedrooms: string
  bathrooms: string
  location: string
  pet_friendly: boolean | string
  parking: boolean | string
  utilities: boolean | string
  landlord: string
  flags: string[]
  location_verified: boolean
  compatibility_note?: string
  match_summary?: string
  reputation?: Reputation
  final_score: number
}

interface RunSummary {
  runNumber: number
  freshnessHours: number
  newListingsFound: number
  rankedCount: number
  completedAt: string
}

interface Session {
  id: string
  status: 'queued' | 'active' | 'completed' | 'failed'
  stage: string
  email: string
  createdAt: string
  expiresAt: string
  nextRunAt: string | null
  lastCompletedRunAt: string | null
  runsCompleted: number
  totalPlannedRuns: number
  searchProfile?: {
    target_city?: string
    target_area?: string
    budget?: { min: number; max: number }
    hard_constraints?: { bedrooms?: string; pet_friendly?: boolean }
    soft_constraints?: { bathrooms?: string; parking?: boolean; utilities?: boolean }
  }
  actionPlan?: {
    target_neighborhoods?: string[]
    widening_steps?: string[]
    what_makes_good_match?: string
  }
  bestListings: Listing[]
  latestNewListings: Listing[]
  latestRunSummary?: RunSummary
  runHistory?: RunSummary[]
  error?: string | null
}

function formatDateTime(value?: string | null) {
  if (!value) return 'Not yet'
  return new Date(value).toLocaleString()
}

function relativeWindow(expiresAt?: string) {
  if (!expiresAt) return ''
  const diffMs = new Date(expiresAt).getTime() - Date.now()
  if (diffMs <= 0) return 'Expired'
  const hours = Math.round(diffMs / (1000 * 60 * 60))
  if (hours >= 24) {
    return `${Math.ceil(hours / 24)} day${Math.ceil(hours / 24) === 1 ? '' : 's'} left`
  }
  return `${hours} hour${hours === 1 ? '' : 's'} left`
}

function ScorePill({ score }: { score: number }) {
  const s = Number(score)
  const tone = s >= 75
    ? { bg: '#f0fdf4', border: '#bbf7d0', text: '#15803d', label: 'Strong match' }
    : s >= 55
      ? { bg: '#fffbeb', border: '#fde68a', text: '#b45309', label: 'Possible match' }
      : { bg: '#fef2f2', border: '#fecaca', text: '#b91c1c', label: 'Weak fit' }

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, color: tone.text, background: tone.bg, border: `1px solid ${tone.border}`, padding: '4px 10px', borderRadius: 999 }}>
      {tone.label} · {s}
    </span>
  )
}

function Tag({ children }: { children: React.ReactNode }) {
  return <span style={{ fontSize: 12, color: '#52525b', background: '#f4f4f5', border: '1px solid #e4e4e7', padding: '4px 10px', borderRadius: 999 }}>{children}</span>
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize: 11, fontWeight: 700, color: '#818cf8', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 12px' }}>{children}</p>
}

function ListingCard({ listing, highlight }: { listing: Listing; highlight?: boolean }) {
  const isTrue = (value: boolean | string) => value === true || value === 'true'

  return (
    <a
      href={listing.url}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: 'block',
        textDecoration: 'none',
        background: highlight ? '#eef2ff' : '#fff',
        border: highlight ? '1px solid #c7d2fe' : '1px solid #e5e7eb',
        borderRadius: 18,
        padding: '18px 20px',
        boxShadow: highlight ? '0 8px 24px rgba(99,102,241,0.10)' : '0 2px 10px rgba(15,23,42,0.05)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 10 }}>
        <div style={{ minWidth: 0 }}>
          <p style={{ fontSize: 16, fontWeight: 700, color: '#111827', margin: '0 0 6px', lineHeight: 1.4 }}>{listing.title}</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Tag>{listing.source}</Tag>
            {listing.location && listing.location !== 'unknown' && <Tag>{listing.location}</Tag>}
            {listing.location_verified && <Tag>Verified area</Tag>}
          </div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          {listing.price && listing.price !== 'unknown' && (
            <p style={{ fontSize: 20, fontWeight: 800, color: '#111827', margin: '0 0 6px' }}>{listing.price}</p>
          )}
          <ScorePill score={listing.final_score} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        {listing.bedrooms && listing.bedrooms !== 'unknown' && <Tag>{listing.bedrooms} bed</Tag>}
        {listing.bathrooms && listing.bathrooms !== 'unknown' && <Tag>{listing.bathrooms} bath</Tag>}
        {isTrue(listing.pet_friendly) && <Tag>Pet friendly</Tag>}
        {isTrue(listing.parking) && <Tag>Parking</Tag>}
        {isTrue(listing.utilities) && <Tag>Utilities included</Tag>}
      </div>

      {(listing.match_summary || listing.compatibility_note) && (
        <div style={{ marginBottom: listing.reputation?.summary ? 12 : 0 }}>
          {listing.match_summary && (
            <p style={{ fontSize: 13, fontWeight: 600, color: '#374151', margin: '0 0 4px' }}>{listing.match_summary}</p>
          )}
          {listing.compatibility_note && (
            <p style={{ fontSize: 13, color: '#6b7280', margin: 0, lineHeight: 1.6 }}>{listing.compatibility_note}</p>
          )}
        </div>
      )}

      {listing.reputation?.summary && (
        <div style={{ paddingTop: 12, borderTop: '1px solid rgba(148,163,184,0.2)' }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: '#374151', margin: '0 0 4px' }}>
            Reputation · {listing.reputation.score}/100
          </p>
          <p style={{ fontSize: 12, color: '#6b7280', margin: 0, lineHeight: 1.6 }}>{listing.reputation.summary}</p>
        </div>
      )}
    </a>
  )
}

export default function StatusPage() {
  const { id } = useParams<{ id: string }>()
  const [session, setSession] = useState<Session | null>(null)
  const [error, setError] = useState('')
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const poll = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/status/${id}`)
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Could not load search session')
      }
      setSession(data.session)
      setError('')
    } catch (err: any) {
      setError(err.message || 'Could not load session')
    }
  }, [id])

  useEffect(() => {
    poll()
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [poll])

  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }

    if (!session) {
      return
    }

    const shouldPollInitialRunOnly =
      (session.status === 'queued' || session.status === 'active') &&
      session.runsCompleted === 0

    if (shouldPollInitialRunOnly) {
      intervalRef.current = setInterval(poll, 5000)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [session, poll])

  if (error && !session) {
    return (
      <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: f, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 20, padding: 32, maxWidth: 420, textAlign: 'center' }}>
          <h2 style={{ fontSize: 22, color: '#111827', margin: '0 0 10px' }}>Search unavailable</h2>
          <p style={{ fontSize: 14, color: '#6b7280', lineHeight: 1.7, margin: '0 0 20px' }}>{error}</p>
          <Link to="/" style={{ color: '#4f46e5', fontWeight: 700, textDecoration: 'none' }}>Start another search</Link>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: f, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: '#6b7280' }}>Loading search session…</p>
      </div>
    )
  }

  const isActive = session.status === 'active' || session.status === 'queued'
  const topListings = session.bestListings || []
  const latestNew = session.latestNewListings || []

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%)', fontFamily: f }}>
      <header style={{ position: 'sticky', top: 0, zIndex: 10, background: 'rgba(248,250,252,0.92)', backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(148,163,184,0.18)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '18px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}>
          <div>
            <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#818cf8', margin: '0 0 6px' }}>RentAgent Session</p>
            <h1 style={{ fontSize: 28, color: '#0f172a', margin: 0 }}>
              {session.searchProfile?.target_city || 'Rental'} search
              {session.searchProfile?.target_area ? ` · ${session.searchProfile.target_area}` : ''}
            </h1>
          </div>
          <Link to="/" style={{ background: '#111827', color: '#fff', textDecoration: 'none', fontWeight: 700, padding: '11px 16px', borderRadius: 12 }}>
            New search
          </Link>
        </div>
      </header>

      <main style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 20px 48px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '320px minmax(0, 1fr)', gap: 24, alignItems: 'start' }}>
          <aside style={{ display: 'grid', gap: 16 }}>
            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 20, padding: 20 }}>
              <SectionTitle>Session status</SectionTitle>
              <div style={{ display: 'grid', gap: 14 }}>
                <div>
                  <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 6px' }}>State</p>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 999, background: isActive ? '#eef2ff' : session.status === 'completed' ? '#f0fdf4' : '#fef2f2', color: isActive ? '#4338ca' : session.status === 'completed' ? '#166534' : '#b91c1c', fontSize: 12, fontWeight: 700 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'currentColor' }} />
                    {session.status}
                  </div>
                </div>
                <div>
                  <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 4px' }}>Runs completed</p>
                  <p style={{ fontSize: 20, fontWeight: 800, color: '#111827', margin: 0 }}>
                    {session.runsCompleted} / {session.totalPlannedRuns}
                  </p>
                </div>
                <div>
                  <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 4px' }}>Session window</p>
                  <p style={{ fontSize: 14, color: '#111827', margin: 0 }}>{relativeWindow(session.expiresAt)}</p>
                </div>
                <div>
                  <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 4px' }}>Last check</p>
                  <p style={{ fontSize: 14, color: '#111827', margin: 0 }}>{formatDateTime(session.lastCompletedRunAt)}</p>
                </div>
                <div>
                  <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 4px' }}>Next check</p>
                  <p style={{ fontSize: 14, color: '#111827', margin: 0 }}>{session.nextRunAt ? formatDateTime(session.nextRunAt) : 'No more checks scheduled'}</p>
                </div>
              </div>
            </div>

            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 20, padding: 20 }}>
              <SectionTitle>Search brief</SectionTitle>
              <div style={{ display: 'grid', gap: 10 }}>
                <Tag>{session.email}</Tag>
                {session.searchProfile?.budget && (
                  <Tag>${session.searchProfile.budget.min} - ${session.searchProfile.budget.max} / month</Tag>
                )}
                {session.searchProfile?.hard_constraints?.bedrooms && (
                  <Tag>{session.searchProfile.hard_constraints.bedrooms} bedrooms</Tag>
                )}
                {session.searchProfile?.soft_constraints?.bathrooms && session.searchProfile.soft_constraints.bathrooms !== 'any' && (
                  <Tag>{session.searchProfile.soft_constraints.bathrooms} bathrooms</Tag>
                )}
                {session.searchProfile?.hard_constraints?.pet_friendly && <Tag>Pet friendly required</Tag>}
                {session.searchProfile?.soft_constraints?.parking && <Tag>Parking preferred</Tag>}
                {session.searchProfile?.soft_constraints?.utilities && <Tag>Utilities preferred</Tag>}
              </div>
              {session.actionPlan?.what_makes_good_match && (
                <p style={{ fontSize: 13, color: '#6b7280', margin: '14px 0 0', lineHeight: 1.7 }}>{session.actionPlan.what_makes_good_match}</p>
              )}
            </div>

            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 20, padding: 20 }}>
              <SectionTitle>Agent strategy</SectionTitle>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                {(session.actionPlan?.target_neighborhoods || []).slice(0, 6).map((neighborhood) => (
                  <Tag key={neighborhood}>{neighborhood}</Tag>
                ))}
              </div>
              <div style={{ display: 'grid', gap: 10 }}>
                {(session.actionPlan?.widening_steps || []).slice(0, 4).map((step) => (
                  <p key={step} style={{ fontSize: 13, color: '#475569', margin: 0, lineHeight: 1.6 }}>{step}</p>
                ))}
              </div>
            </div>
          </aside>

          <section style={{ display: 'grid', gap: 20 }}>
            {error && (
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', padding: '14px 16px', borderRadius: 16, fontSize: 14 }}>
                {error}
              </div>
            )}

            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 20, padding: 20 }}>
              <SectionTitle>{isActive ? 'Fresh results from the latest run' : 'Latest new matches found'}</SectionTitle>
              {session.latestRunSummary && (
                <p style={{ fontSize: 14, color: '#475569', margin: '0 0 16px', lineHeight: 1.7 }}>
                  Run {session.latestRunSummary.runNumber} checked listings from the last {session.latestRunSummary.freshnessHours} hours and surfaced {session.latestRunSummary.newListingsFound} new matches.
                </p>
              )}
              {latestNew.length > 0 ? (
                <div style={{ display: 'grid', gap: 14 }}>
                  {latestNew.map((listing) => (
                    <ListingCard key={listing.fingerprint} listing={listing} highlight />
                  ))}
                </div>
              ) : (
                <p style={{ fontSize: 14, color: '#6b7280', margin: 0, lineHeight: 1.7 }}>
                  No brand-new listings have surfaced yet. The agent is keeping the session alive and will check again on the next scheduled run.
                </p>
              )}
            </div>

            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 20, padding: 20 }}>
              <SectionTitle>Best matches so far</SectionTitle>
              {topListings.length > 0 ? (
                <div style={{ display: 'grid', gap: 14 }}>
                  {topListings.map((listing) => (
                    <ListingCard key={listing.fingerprint} listing={listing} />
                  ))}
                </div>
              ) : (
                <p style={{ fontSize: 14, color: '#6b7280', margin: 0, lineHeight: 1.7 }}>
                  The agent hasn&apos;t found any promising listings yet. It will keep widening trusted source coverage and nearby areas over the remaining session window.
                </p>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
