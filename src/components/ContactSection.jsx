import { useState } from 'react'
import Icon from './Icon.jsx'

const initialForm = { name: '', email: '', phone: '', message: '' }

function validate(form) {
  const errors = {}
  if (form.name.trim().length < 2) errors.name = 'Please enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'Please enter a valid email address.'
  const phoneDigits = form.phone.replace(/\D/g, '')
  if (phoneDigits.length < 10 || phoneDigits.length > 15) errors.phone = 'Please enter a valid phone number.'
  if (form.message.trim().length < 10) errors.message = 'Please enter at least 10 characters.'
  return errors
}

export default function ContactSection() {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [success, setSuccess] = useState(false)

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setSuccess(false)
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) return

    setForm(initialForm)
    setSuccess(true)
  }

  return (
    <section className="contact-section" id="contact">
      <div className="contact-copy">
        <div className="section-kicker"><span /> CONTACT US</div>
        <h2>We Would Love<br />to Hear From You</h2>
        <p>Have a question, feedback or a special request? Send us a message and our cafe team will get back to you.</p>
        <div className="contact-detail"><Icon name="phone" size={17} /><span>+91 89250 33533</span></div>
      </div>

      <form className="contact-form" noValidate onSubmit={handleSubmit}>
        <div className="contact-field">
          <label htmlFor="contact-name">Name</label>
          <input id="contact-name" name="name" value={form.name} onChange={updateField} autoComplete="name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'contact-name-error' : undefined} />
          {errors.name && <span className="contact-error" id="contact-name-error" role="alert">{errors.name}</span>}
        </div>
        <div className="contact-field">
          <label htmlFor="contact-email">Email</label>
          <input id="contact-email" name="email" type="email" value={form.email} onChange={updateField} autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'contact-email-error' : undefined} />
          {errors.email && <span className="contact-error" id="contact-email-error" role="alert">{errors.email}</span>}
        </div>
        <div className="contact-field contact-field-wide">
          <label htmlFor="contact-phone">Phone Number</label>
          <input id="contact-phone" name="phone" type="tel" value={form.phone} onChange={updateField} autoComplete="tel" aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'contact-phone-error' : undefined} />
          {errors.phone && <span className="contact-error" id="contact-phone-error" role="alert">{errors.phone}</span>}
        </div>
        <div className="contact-field contact-field-wide">
          <label htmlFor="contact-message">Message</label>
          <textarea id="contact-message" name="message" rows="4" value={form.message} onChange={updateField} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'contact-message-error' : undefined} />
          {errors.message && <span className="contact-error" id="contact-message-error" role="alert">{errors.message}</span>}
        </div>
        <button className="button button-primary contact-submit" type="submit">Send Message <Icon name="arrow" size={15} /></button>
        {success && <p className="contact-success" role="status" aria-live="polite">Thank you! Your message has been received successfully.</p>}
      </form>
    </section>
  )
}
