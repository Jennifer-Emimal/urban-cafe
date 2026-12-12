import Icon from './Icon.jsx'
import { buildWhatsAppUrl } from '../utils/whatsapp.js'

export default function FloatingWhatsApp({ phoneNumber }) {
  const href = buildWhatsAppUrl(phoneNumber)
  if (!href) return null

  return (
    <a
      className="floating-whatsapp"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with The Urban Cafe on WhatsApp"
    >
      <Icon name="whatsapp" size={21} />
    </a>
  )
}
