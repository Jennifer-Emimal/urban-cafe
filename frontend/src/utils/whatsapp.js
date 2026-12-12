export function buildWhatsAppUrl(phoneNumber, message = 'Hello The Urban Cafe! I would like to know more.') {
  const rawNumber = String(phoneNumber || '').trim()
  if (!rawNumber.startsWith('+')) return ''
  const digits = rawNumber.replace(/\D/g, '')
  if (!/^[1-9]\d{7,14}$/.test(digits)) return ''
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}
