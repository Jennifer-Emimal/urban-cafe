import { useState } from 'react'
import Icon from './Icon.jsx'
import { submitContactMessage } from '../services/api.js'

const initialForm = { name: '', email: '', phone: '', subject: '', message: '' }

function validate(form) {
  const errors = {}
  if (form.name.trim().length < 2) errors.name = 'Please enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = 'Please enter a valid email address.'
  const phoneDigits = form.phone.replace(/\D/g, '')
  if (form.phone.trim() && (phoneDigits.length < 7 || phoneDigits.length > 15)) errors.phone = 'Please enter a valid phone number.'
  if (form.subject.trim().length < 2) errors.subject = 'Please enter a subject.'
  if (form.message.trim().length < 10) errors.message = 'Please enter at least 10 characters.'
  return errors
}

export default function ContactSection({ settings = {} }) {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setSuccess(false)
    setSubmitError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return
    const nextErrors = validate(form)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    setSubmitError('')
    setSuccess(false)
    try {
      await submitContactMessage({ ...form, name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), subject: form.subject.trim(), message: form.message.trim() })
      setForm(initialForm)
      setSuccess(true)
    } catch (error) {
      setSubmitError(error.message || 'We could not send your message. Please try again later.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="contact-section" id="contact">
      <div className="contact-copy">
        <div className="section-kicker"><span /> CONTACT US</div>
        <h2>We Would Love<br />to Hear From You</h2>
        <p>Have a question, feedback or a special request? Send us a message and our cafe team will get back to you.</p>
        {settings.contactPhone && <div className="contact-detail"><Icon name="phone" size={17} /><a href={`tel:${settings.contactPhone.replace(/[^+\d]/g, '')}`}>{settings.contactPhone}</a></div>}
        {settings.contactEmail && <div className="contact-detail"><Icon name="mail" size={17} /><a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a></div>}
        {settings.address && <div className="contact-detail"><Icon name="pin" size={17} /><span>{settings.address}</span></div>}
      </div>

      <form className="contact-form" noValidate onSubmit={handleSubmit}>
        <div className="contact-field">
          <label htmlFor="contact-name">Name</label>
          <input id="contact-name" name="name" value={form.name} onChange={updateField} autoComplete="name" maxLength="120" required disabled={submitting} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'contact-name-error' : undefined} />
          {errors.name && <span className="contact-error" id="contact-name-error" role="alert">{errors.name}</span>}
        </div>
        <div className="contact-field">
          <label htmlFor="contact-email">Email</label>
          <input id="contact-email" name="email" type="email" value={form.email} onChange={updateField} autoComplete="email" maxLength="254" required disabled={submitting} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'contact-email-error' : undefined} />
          {errors.email && <span className="contact-error" id="contact-email-error" role="alert">{errors.email}</span>}
        </div>
        <div className="contact-field contact-field-wide">
          <label htmlFor="contact-phone">Phone Number</label>
          <input id="contact-phone" name="phone" type="tel" value={form.phone} onChange={updateField} autoComplete="tel" maxLength="40" disabled={submitting} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'contact-phone-error' : undefined} />
          {errors.phone && <span className="contact-error" id="contact-phone-error" role="alert">{errors.phone}</span>}
        </div>
        <div className="contact-field contact-field-wide">
          <label htmlFor="contact-subject">Subject</label>
          <input id="contact-subject" name="subject" value={form.subject} onChange={updateField} maxLength="180" required disabled={submitting} aria-invalid={Boolean(errors.subject)} aria-describedby={errors.subject ? 'contact-subject-error' : undefined} />
          {errors.subject && <span className="contact-error" id="contact-subject-error" role="alert">{errors.subject}</span>}
        </div>
        <div className="contact-field contact-field-wide">
          <label htmlFor="contact-message">Message</label>
          <textarea id="contact-message" name="message" rows="4" value={form.message} onChange={updateField} maxLength="5000" required disabled={submitting} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'contact-message-error' : undefined} />
          {errors.message && <span className="contact-error" id="contact-message-error" role="alert">{errors.message}</span>}
        </div>
        <button className="button button-primary contact-submit" type="submit" disabled={submitting}>{submitting ? 'Sending…' : 'Send Message'} {!submitting && <Icon name="arrow" size={15} />}</button>
        {submitError && <p className="contact-error contact-form-message" role="alert">{submitError}</p>}
        {success && <p className="contact-success" role="status" aria-live="polite">Thank you! Your message has been received successfully.</p>}
      </form>
    </section>
  )
}
