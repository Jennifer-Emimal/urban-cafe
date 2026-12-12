import Icon from './Icon.jsx'

const WHATSAPP_NUMBER = '918925033533'

export default function FloatingWhatsApp() {
  return (
    <a
      className="floating-whatsapp"
      href={`https://wa.me/${WHATSAPP_NUMBER}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with The Urban Cafe on WhatsApp"
    >
      <Icon name="whatsapp" size={21} />
    </a>
  )
}
