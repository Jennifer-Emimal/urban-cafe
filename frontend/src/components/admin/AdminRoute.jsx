import { useCallback, useEffect, useState } from 'react'
import { fetchCurrentAdmin } from '../../services/api.js'
import '../../styles/admin.css'

export default function AdminRoute({ children }) {
  const [admin, setAdmin] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const checkSession = useCallback(async () => {
    setIsLoading(true)
    setError('')

    try {
      const response = await fetchCurrentAdmin()
      setAdmin(response.admin)
    } catch (requestError) {
      if (requestError.status === 401 || requestError.status === 403) {
        window.location.replace('/admin/login')
        return
      }

      setError('Unable to verify your admin session. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function verifySession() {
      try {
        const response = await fetchCurrentAdmin()
        if (!cancelled) setAdmin(response.admin)
      } catch (requestError) {
        if (requestError.status === 401 || requestError.status === 403) {
          window.location.replace('/admin/login')
          return
        }

        if (!cancelled) setError('Unable to verify your admin session. Please try again.')
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    verifySession()

    return () => {
      cancelled = true
    }
  }, [checkSession])

  if (isLoading) {
    return (
      <main className="admin-loading-screen" aria-live="polite">
        <div className="admin-loading-mark" aria-hidden="true" />
        <p>Checking admin session...</p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="admin-loading-screen">
        <section className="admin-session-error" role="alert">
          <h1>Session check failed</h1>
          <p>{error}</p>
          <button className="button button-primary" type="button" onClick={checkSession}>
            Try again
          </button>
        </section>
      </main>
    )
  }

  if (!admin) return null

  return children({ admin })
}
