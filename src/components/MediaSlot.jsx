import { useState } from 'react'
import Icon from './Icon.jsx'
import { isValidMediaUrl } from '../services/api.js'

export function BrandedPlaceholder({
  className = '',
  compact = false,
  label = 'THE URBAN CAFE',
  showLabel = !compact,
}) {
  return (
    <div
      className={`media-placeholder${compact ? ' is-compact' : ''}${className ? ` ${className}` : ''}`}
      aria-hidden="true"
    >
      <span className="media-placeholder-mark">
        <Icon name="coffee" size={compact ? 20 : 28} />
      </span>
      {showLabel && <span className="media-placeholder-label">{label}</span>}
    </div>
  )
}

export function SafeMediaImage({
  media,
  src,
  alt = '',
  className = '',
  loading,
  role,
  tabIndex,
  onClick,
  onKeyDown,
  fallback = null,
}) {
  const [failedUrl, setFailedUrl] = useState(null)
  const rawUrl = media?.imageUrl ?? src ?? ''
  const validUrl = isValidMediaUrl(rawUrl) ? rawUrl.trim() : ''
  const resolvedAlt = media?.altText?.trim() || alt || media?.title?.trim() || ''

  if (!validUrl || failedUrl === validUrl) {
    return fallback
  }

  return (
    <img
      className={className || undefined}
      src={validUrl}
      alt={resolvedAlt}
      loading={loading}
      role={role}
      tabIndex={tabIndex}
      onClick={onClick}
      onKeyDown={onKeyDown}
      onError={(event) => {
        event.currentTarget.onerror = null
        setFailedUrl(validUrl)
      }}
    />
  )
}
