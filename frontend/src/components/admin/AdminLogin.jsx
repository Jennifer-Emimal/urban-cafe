import { useState } from 'react'
import Icon from '../Icon.jsx'
import { loginAdmin } from '../../services/api.js'
import '../../styles/admin.css'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (isLoading) return

    const normalizedEmail = email.trim().toLowerCase()
    if (!emailPattern.test(normalizedEmail)) {
      setError('Please enter a valid email address.')
      return
    }

    if (!password) {
      setError('Please enter your password.')
      return
    }

    setError('')
    setIsLoading(true)

    try {
      await loginAdmin(normalizedEmail, password)
      window.location.assign('/admin/dashboard')
    } catch (requestError) {
      if (requestError.status === 401) {
        setError('Invalid email or password.')
      } else {
        setError('Unable to sign in right now. Please check your connection and try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="admin-login-page">
      <div className="admin-login-ambient admin-login-ambient-one" aria-hidden="true" />
      <div className="admin-login-ambient admin-login-ambient-two" aria-hidden="true" />

      <section className="admin-login-panel" aria-labelledby="admin-login-title">
        <div className="admin-login-brand">
          <span className="admin-login-brand-mark"><Icon name="coffee" size={28} /></span>
          <span className="admin-login-brand-name">THE URBAN <b>CAFE</b></span>
        </div>

        <div className="admin-login-heading">
          <div className="section-kicker"><span /> ADMIN PORTAL</div>
          <h1 id="admin-login-title">Welcome back</h1>
          <p>Sign in to manage Urban Cafe website content.</p>
        </div>

        <form className="admin-login-form" noValidate onSubmit={handleSubmit}>
          <div className="admin-login-field">
            <label htmlFor="admin-email">Email address</label>
            <div className="admin-login-input-wrap">
              <Icon name="mail" size={17} />
              <input
                id="admin-email"
                name="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                disabled={isLoading}
                aria-invalid={Boolean(error && !email)}
              />
            </div>
          </div>

          <div className="admin-login-field">
            <label htmlFor="admin-password">Password</label>
            <div className="admin-login-input-wrap">
              <Icon name="user" size={17} />
              <input
                id="admin-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                disabled={isLoading}
              />
              <button
                className="admin-password-toggle"
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                disabled={isLoading}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {error && <p className="admin-login-error" role="alert">{error}</p>}

          <button className="button button-primary admin-login-submit" type="submit" disabled={isLoading}>
            {isLoading ? 'Signing in...' : 'Sign in'}
            {!isLoading && <Icon name="arrow" size={15} />}
          </button>
        </form>

        <p className="admin-login-security">Secure administrator access</p>
      </section>
    </main>
  )
}
