import { useNavigate } from 'react-router-dom'
import { ryanairResult } from './CallbackPage'

export function ResultPage() {
  const navigate = useNavigate()

  if (!ryanairResult) {
    navigate('/')
    return null
  }

  const { connected, data, email } = ryanairResult

  return (
    <div className="card">
      <h1>✈️ Ryanair Check Result</h1>

      {email && (
        <div className="detail-row">
          <span className="detail-label">Account</span>
          <span className="detail-value">{email}</span>
        </div>
      )}

      <div className="detail-row" style={{ marginTop: '1rem' }}>
        <span className="detail-label">Ryanair membership</span>
        <span className={`badge ${connected ? 'connected' : 'not-connected'}`}>
          {connected ? '✓ Connected' : '✗ Not connected'}
        </span>
      </div>

      {connected && data && Object.keys(data).length > 0 && (
        <div style={{ marginTop: '1.5rem' }}>
          <p style={{ marginBottom: '0.75rem', fontWeight: 600 }}>Membership details</p>
          {Object.entries(data).map(([key, value]) => (
            <div className="detail-row" key={key}>
              <span className="detail-label">{key}</span>
              <span className="detail-value">{String(value)}</span>
            </div>
          ))}
        </div>
      )}

      {!connected && (
        <p style={{ marginTop: '1rem' }}>
          No Ryanair account was found linked to your Humanity profile. You can
          connect it through the{' '}
          <a
            href="https://app.sandbox.humanity.org"
            target="_blank"
            rel="noreferrer"
          >
            Humanity dashboard
          </a>
          .
        </p>
      )}

      <div style={{ marginTop: '2rem' }}>
        <button className="btn secondary" onClick={() => navigate('/')}>
          ← Start over
        </button>
      </div>
    </div>
  )
}
