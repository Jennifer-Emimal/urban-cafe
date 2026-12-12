import { useState } from 'react'
import Icon from '../Icon.jsx'
import { logoutAdmin } from '../../services/api.js'
import '../../styles/admin.css'

const navigation = [
  { label: 'Overview', key: 'overview', icon: 'chart' },
  { label: 'Categories', key: 'categories', icon: 'pizza' },
  { label: 'Gallery', key: 'gallery', icon: 'document' },
  { label: 'Homepage', key: 'homepage', icon: 'store' },
  { label: 'Our Story', key: 'our-story', icon: 'coffee' },
  { label: 'Franchise', key: 'franchise', icon: 'handshake' },
  { label: 'Promotional Images', key: 'promotional', icon: 'badge' },
  { label: 'Settings', key: 'settings', icon: 'user', disabled: true },
]

export default function AdminLayout({
  admin,
  activeSection,
  onNavigate,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  async function handleLogout() {
    if (isLoggingOut) return
    setIsLoggingOut(true)

    try {
      await logoutAdmin()
    } finally {
      window.location.replace('/admin/login')
    }
  }

  return (
    <div className={`admin-dashboard-shell${sidebarOpen ? ' sidebar-open' : ''}`}>
      <button
        className="admin-sidebar-backdrop"
        type="button"
        aria-label="Close navigation"
        onClick={() => setSidebarOpen(false)}
      />

      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <span className="admin-sidebar-mark"><Icon name="coffee" size={25} /></span>
          <span>THE URBAN <b>CAFE</b><small>ADMIN PORTAL</small></span>
        </div>

        <nav className="admin-sidebar-nav" aria-label="Admin navigation">
          {navigation.map((item) => (
            <button
              className={activeSection === item.key ? 'active' : ''}
              type="button"
              key={item.label}
              disabled={item.disabled}
              aria-current={activeSection === item.key ? 'page' : undefined}
              onClick={() => {
                onNavigate(item.key)
                setSidebarOpen(false)
              }}
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
              {item.disabled && <small>Coming soon</small>}
            </button>
          ))}
          <button className="admin-sidebar-logout" type="button" onClick={handleLogout} disabled={isLoggingOut}>
            <Icon name="arrow-left" size={18} />
            <span>{isLoggingOut ? 'Signing out...' : 'Logout'}</span>
          </button>
        </nav>

        <div className="admin-sidebar-account">
          <div className="admin-account-icon"><Icon name="user" size={18} /></div>
          <div>
            <span>Signed in as</span>
            <strong>{admin.email}</strong>
          </div>
        </div>
      </aside>

      <div className="admin-dashboard-main">
        <header className="admin-dashboard-header">
          <button
            className="admin-menu-toggle"
            type="button"
            aria-label="Open navigation"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen(true)}
          >
            <span /><span /><span />
          </button>
          <div>
            <span>Urban Cafe Admin</span>
            <strong>Content Management</strong>
          </div>
          <div className="admin-header-email">{admin.email}</div>
        </header>

        <main className="admin-dashboard-content">{children}</main>
      </div>
    </div>
  )
}
