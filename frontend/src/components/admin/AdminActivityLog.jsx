import { useEffect, useMemo, useState } from 'react'
import Icon from '../Icon.jsx'
import { downloadActivityLogCsv, fetchActivityLog, fetchActivityLogs } from '../../services/api.js'

const SECTIONS = [
  { key: 'auth', label: 'Admin & Authentication' },
  { key: 'menu', label: 'Menu Management' },
  { key: 'categories', label: 'Category Management' },
  { key: 'media', label: 'Media & Image Management' },
]

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString()
}

function prettyAction(action = '') {
  return action.replace(/[._]/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export default function AdminActivityLog() {
  const [activeSection, setActiveSection] = useState('auth')
  const [status, setStatus] = useState('')
  const [moduleFilter, setModuleFilter] = useState('section')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [response, setResponse] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [isExporting, setIsExporting] = useState(false)

  const effectiveModule = moduleFilter === 'section' ? activeSection : moduleFilter === 'all' ? '' : moduleFilter
  const filters = useMemo(() => ({ module: effectiveModule, status, from, to, search, page, limit: 25 }), [effectiveModule, status, from, to, search, page])

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(searchInput.trim()), 250)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    let cancelled = false
    fetchActivityLogs(filters)
      .then((result) => { if (!cancelled) { setResponse(result); setError('') } })
      .catch((requestError) => { if (!cancelled) setError(requestError.message || 'Unable to load activity records.') })
      .finally(() => { if (!cancelled) setIsLoading(false) })
    return () => { cancelled = true }
  }, [filters])

  function chooseSection(section) {
    setIsLoading(true)
    setError('')
    setActiveSection(section)
    setModuleFilter('section')
    setPage(1)
  }

  async function openDetails(id) {
    try {
      const result = await fetchActivityLog(id)
      setSelected(result.activity)
    } catch (requestError) {
      setError(requestError.message || 'Unable to load activity details.')
    }
  }

  async function exportCsv() {
    setIsExporting(true)
    setError('')
    try {
      const blob = await downloadActivityLogCsv({ module: effectiveModule, status, from, to, search })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'urban-cafe-activity-log.csv'
      document.body.append(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    } catch (requestError) {
      setError(requestError.message || 'Unable to export activity records.')
    } finally {
      setIsExporting(false)
    }
  }

  const summary = response?.summary || { total: 0, success: 0, failed: 0 }
  const totalPages = response?.pagination?.totalPages || 1

  return (
    <section className="admin-activity-page">
      <div className="admin-content-heading admin-activity-heading">
        <div>
          <div className="section-kicker"><span /> AUDIT HISTORY</div>
          <h1>Activity Log</h1>
          <p>Review administrator, menu, category, and media changes recorded by the server.</p>
        </div>
        <button className="button button-outline" type="button" onClick={exportCsv} disabled={isExporting}>
          <Icon name="download" size={15} /> {isExporting ? 'Preparing…' : 'Export CSV'}
        </button>
      </div>

      <div className="admin-activity-tabs" role="tablist" aria-label="Activity sections">
        {SECTIONS.map((section) => <button key={section.key} type="button" role="tab" aria-selected={activeSection === section.key} className={activeSection === section.key ? 'active' : ''} onClick={() => chooseSection(section.key)}>{section.label}</button>)}
      </div>

      <div className="admin-activity-stats">
        <article><span>Total activities</span><strong>{summary.total}</strong></article>
        <article><span>Successful</span><strong>{summary.success}</strong></article>
        <article><span>Failed</span><strong>{summary.failed}</strong></article>
      </div>

      <div className="admin-activity-filters">
        <label className="admin-activity-search">Search<input type="search" value={searchInput} onChange={(event) => { setIsLoading(true); setSearchInput(event.target.value); setPage(1) }} placeholder="Admin, action or description" /></label>
        <label>From<input type="date" value={from} onChange={(event) => { setIsLoading(true); setFrom(event.target.value); setPage(1) }} /></label>
        <label>To<input type="date" value={to} onChange={(event) => { setIsLoading(true); setTo(event.target.value); setPage(1) }} /></label>
        <label>Status<select value={status} onChange={(event) => { setIsLoading(true); setStatus(event.target.value); setPage(1) }}><option value="">All statuses</option><option value="success">Successful</option><option value="failed">Failed</option></select></label>
        <label>Module<select value={moduleFilter} onChange={(event) => { setIsLoading(true); setModuleFilter(event.target.value); if (SECTIONS.some((section) => section.key === event.target.value)) setActiveSection(event.target.value); setPage(1) }}><option value="section">Current section</option><option value="all">All modules</option>{SECTIONS.map((section) => <option value={section.key} key={section.key}>{section.label}</option>)}</select></label>
      </div>

      {error && <p className="admin-upload-error" role="alert">{error}</p>}
      {isLoading ? <p className="admin-activity-state" role="status">Loading activity…</p> : response?.activities?.length ? (
        <div className="admin-activity-table-wrap">
          <table className="admin-activity-table">
            <thead><tr><th>Admin</th><th>Action</th><th>Module</th><th>Description</th><th>Date &amp; time</th><th>Status</th><th /></tr></thead>
            <tbody>{response.activities.map((activity) => <tr key={activity._id}>
              <td>{activity.adminName || activity.adminEmail || 'Unknown'}</td>
              <td>{prettyAction(activity.action)}</td>
              <td>{SECTIONS.find((section) => section.key === activity.module)?.label || activity.module}</td>
              <td>{activity.description}</td>
              <td>{formatDate(activity.createdAt)}</td>
              <td><span className={`admin-activity-status ${activity.status}`}>{activity.status === 'success' ? 'Success' : 'Failed'}</span></td>
              <td><button className="admin-activity-view" type="button" onClick={() => openDetails(activity._id)}>View details</button></td>
            </tr>)}</tbody>
          </table>
          <footer className="admin-activity-pagination"><span>Page {page} of {totalPages} · {response.pagination?.total || 0} records</span><div><button type="button" onClick={() => { setIsLoading(true); setPage((current) => Math.max(1, current - 1)) }} disabled={page <= 1}>Previous</button><button type="button" onClick={() => { setIsLoading(true); setPage((current) => Math.min(totalPages, current + 1)) }} disabled={page >= totalPages}>Next</button></div></footer>
        </div>
      ) : <div className="admin-activity-state">No activity records match these filters.</div>}

      {selected && <div className="admin-activity-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}>
        <section className="admin-activity-modal" role="dialog" aria-modal="true" aria-labelledby="admin-activity-detail-title">
          <header><div><span>ACTIVITY DETAILS</span><h2 id="admin-activity-detail-title">{prettyAction(selected.action)}</h2></div><button type="button" aria-label="Close details" onClick={() => setSelected(null)}><Icon name="close" size={18} /></button></header>
          <dl>
            <div><dt>Description</dt><dd>{selected.description}</dd></div>
            <div><dt>Admin</dt><dd>{selected.adminName ? `${selected.adminName} · ` : ''}{selected.adminEmail || 'Unknown'} {selected.adminId ? `(${selected.adminId})` : ''}</dd></div>
            <div><dt>Module</dt><dd>{selected.module}</dd></div>
            <div><dt>Entity</dt><dd>{selected.entityType || '—'} {selected.entityId}</dd></div>
            <div><dt>Timestamp</dt><dd>{formatDate(selected.createdAt)}</dd></div>
            <div><dt>Status</dt><dd>{selected.status}</dd></div>
            {selected.previousValue && <div className="wide"><dt>Previous value</dt><dd><pre>{JSON.stringify(selected.previousValue, null, 2)}</pre></dd></div>}
            {selected.newValue && <div className="wide"><dt>New value</dt><dd><pre>{JSON.stringify(selected.newValue, null, 2)}</pre></dd></div>}
          </dl>
          <footer><button className="button button-outline" type="button" onClick={() => setSelected(null)}>Close</button></footer>
        </section>
      </div>}
    </section>
  )
}
