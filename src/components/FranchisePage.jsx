import { useState } from 'react'
import Icon from './Icon.jsx'

const highlights = [
  { title: 'Growing Cafe Brand', icon: 'coffee' },
  { title: 'Proven Business Model', icon: 'store' },
  { title: 'End-to-End Support', icon: 'group' },
  { title: 'Expanding Across India', icon: 'pin' },
]

const reasons = [
  { title: 'Beloved Menu', copy: 'A wide, crowd-favourite menu with high repeat value.', icon: 'sandwich' },
  { title: 'Brand Strength', copy: 'A modern, well-established cafe brand with growing demand.', icon: 'chart' },
  { title: 'Complete Support', copy: 'Training, setup guidance, operations and marketing support.', icon: 'handshake' },
  { title: 'Scalable Opportunity', copy: 'Flexible models and attractive growth potential.', icon: 'leaf' },
]

const process = [
  { title: 'Apply', copy: 'Submit your franchise interest form.', icon: 'document' },
  { title: 'Connect', copy: 'Our team will discuss the opportunity with you.', icon: 'message' },
  { title: 'Plan', copy: 'Finalize the location, investment and setup.', icon: 'store' },
  { title: 'Launch', copy: 'Get trained, set up your cafe and open with our support.', icon: 'rocket' },
]

const chennaiLocations = ['Anna Nagar', 'T. Nagar', 'Velachery', 'Adyar', 'OMR · Perungudi']

const faqs = [
  {
    question: 'What is the total investment required to open an Urban Cafe franchise?',
    answer: 'The indicative investment range is ₹25–60 lakhs*. Final investment depends on the location, site requirements and outlet format.',
  },
  {
    question: 'What is the space requirement for a franchise outlet?',
    answer: 'The indicative area requirement is 800–1,500 sq. ft. in a high-footfall area. Final requirements depend on the site and format.',
  },
  {
    question: 'Do you provide training and operational support?',
    answer: 'Training, setup guidance, operational help and marketing support are part of the franchise support model.',
  },
  {
    question: 'Is the menu standardised across all outlets?',
    answer: 'Menu and operating standards are discussed as part of the franchise process to maintain a consistent Urban Cafe experience.',
  },
  {
    question: 'How long is the franchise agreement?',
    answer: 'The indicative agreement tenure is 5–10 years, subject to the final franchise agreement.',
  },
  {
    question: 'How can I apply for a franchise?',
    answer: 'Use the inquiry section on this page to share your interest. This static website does not send form submissions yet.',
  },
]

const photo = (id, width = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`

export default function FranchisePage() {
  const [formNotice, setFormNotice] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setFormNotice('Your details have not been sent. This static website does not have a submission service yet.')
  }

  return (
    <main className="franchise-page">
      <div className="franchise-breadcrumb">
        <a href="/#home">Home</a><span>›</span><span aria-current="page">Franchise</span>
      </div>

      <section className="franchise-hero">
        <img className="franchise-hero-image" src={photo('photo-1517248135467-4c7edcad34c4', 1800)} alt="A warmly lit cafe welcoming its evening guests" />
        <div className="franchise-hero-shade" />
        <div className="franchise-hero-copy">
          <h1>Partner With<br /><em>The Urban Cafe</em></h1>
          <p>Bring the Urban Cafe experience to your city. Be a part of a growing food brand loved for its great food, inviting ambience and strong customer loyalty.</p>
          <div className="franchise-hero-actions">
            <a className="button button-primary" href="#inquiry">Apply for Franchise <Icon name="arrow" size={14} /></a>
            <a className="button button-outline" href="/franchise-brochure.html" download="The-Urban-Cafe-Franchise-Brochure.html"><Icon name="download" size={14} /> Download Franchise Brochure</a>
          </div>
        </div>
      </section>

      <section className="franchise-highlights" aria-label="Franchise highlights">
        {highlights.map((item) => (
          <div className="franchise-highlight" key={item.title}>
            <Icon name={item.icon} size={25} />
            <span>{item.title}</span>
          </div>
        ))}
      </section>

      <section className="franchise-benefits">
        <Icon className="franchise-ornament franchise-ornament-pizza" name="pizza" size={72} />
        <Icon className="franchise-ornament franchise-ornament-burger" name="burger" size={72} />
        <div className="section-kicker centered-kicker"><span /> WHY PARTNER WITH US <span /></div>
        <h2>A Franchise That Serves More Than Food</h2>
        <p className="franchise-benefit-intro">Join a trusted cafe brand with a strong menu, recognisable identity<br className="desktop-break" /> and a growing customer base.</p>
        <div className="franchise-reason-grid">
          {reasons.map((reason) => (
            <article className="franchise-reason-card" key={reason.title}>
              <Icon name={reason.icon} size={29} />
              <h3>{reason.title}</h3>
              <p>{reason.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="franchise-process">
        <div className="section-kicker centered-kicker"><span /> THE FRANCHISE PROCESS <span /></div>
        <h2>A Simple Path To Ownership</h2>
        <div className="franchise-process-grid">
          {process.map((step, index) => (
            <article className="franchise-process-step" key={step.title}>
              <span className="franchise-process-icon"><Icon name={step.icon} size={24} /></span>
              <h3>{index + 1}. {step.title}</h3>
              <p>{step.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="franchise-locations" aria-labelledby="franchise-locations-title">
        <div className="section-kicker centered-kicker"><span /> CHENNAI PRESENCE <span /></div>
        <h2 id="franchise-locations-title">Our Chennai Branches</h2>
        <p>Find The Urban Cafe across Chennai at these five convenient locations.</p>
        <div className="franchise-location-grid">
          {chennaiLocations.map((location) => (
            <article className="franchise-location-card" key={location}>
              <span className="franchise-location-pin"><Icon name="pin" size={20} /></span>
              <span className="franchise-location-label">The Urban Cafe</span>
              <h3>{location}</h3>
              <p>Chennai, Tamil Nadu</p>
            </article>
          ))}
        </div>
      </section>

      <section className="franchise-details" id="requirements">
        <div className="franchise-details-left">
          <h2 className="franchise-block-title">Franchise Model &amp; Requirements</h2>
          <div className="franchise-requirements">
            <div className="franchise-requirement-cards">
              <article className="franchise-requirement-card">
                <Icon name="store" size={23} />
                <span><b>Franchise Model</b><small>Single Outlet (city/region based)</small></span>
                <Icon className="requirement-arrow" name="arrow" size={14} />
              </article>
              <article className="franchise-requirement-card">
                <Icon name="target" size={23} />
                <span><b>Ideal Requirements</b><small>Commercial space in a high-footfall area (malls, commercial streets, colleges, IT parks, etc.)</small></span>
                <Icon className="requirement-arrow" name="arrow" size={14} />
              </article>
            </div>
            <div className="franchise-key-highlights">
              <h3>Key Highlights</h3>
              <ul>
                <li><Icon name="check" size={12} /> <span>Area Requirement: <b>800 – 1,500 sq. ft.</b></span></li>
                <li><Icon name="check" size={12} /> <span>Investment Range: <b>₹25 – 60 Lakhs*</b></span></li>
                <li><Icon name="check" size={12} /> <span>Franchise Fee: <b>Applicable</b></span></li>
                <li><Icon name="check" size={12} /> <span>Royalty: <b>Revenue-linked</b></span></li>
                <li><Icon name="check" size={12} /> <span>Agreement Tenure: <b>5 – 10 Years</b></span></li>
              </ul>
              <small>*Investment may vary based on location, site and format.</small>
            </div>
          </div>

          <div className="franchise-faq">
            <h2 className="franchise-block-title">Frequently Asked Questions</h2>
            <div className="franchise-faq-list">
              {faqs.map((faq) => (
                <details key={faq.question}>
                  <summary>{faq.question}<Icon name="plus" size={13} /></summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>

        <aside className="franchise-inquiry" id="inquiry">
          <h2>Franchise Inquiry</h2>
          <p>Take the first step towards owning an Urban Cafe.</p>
          <form aria-label="Franchise inquiry" onSubmit={handleSubmit}>
            <div className="franchise-form-grid">
              <label><span><Icon name="user" size={13} /><input name="name" autoComplete="name" aria-label="Full name" placeholder="Full Name *" required /></span></label>
              <label><span><Icon name="mail" size={13} /><input name="email" type="email" autoComplete="email" aria-label="Email address" placeholder="Email Address *" required /></span></label>
              <label><span><Icon name="phone" size={13} /><input name="phone" type="tel" autoComplete="tel" aria-label="Phone number" placeholder="Phone Number *" required /></span></label>
              <label><span><Icon name="pin" size={13} /><input name="location" autoComplete="address-level2" aria-label="Preferred city or location" placeholder="Preferred City / Location *" required /></span></label>
              <label>
                <select name="investment" aria-label="Available investment range">
                  <option value="">Available Investment Range</option>
                  <option>₹25–60 Lakhs</option>
                  <option>Above ₹60 Lakhs</option>
                  <option>Prefer to discuss</option>
                </select>
              </label>
              <label>
                <select name="space" aria-label="Proposed space in square feet">
                  <option value="">Proposed Space (sq. ft.)</option>
                  <option>800–1,500 sq. ft.</option>
                  <option>Above 1,500 sq. ft.</option>
                  <option>Not decided yet</option>
                </select>
              </label>
            </div>
            <label className="franchise-plan-label"><textarea name="plan" rows="3" aria-label="Tell us about your plan (optional)" placeholder="Tell us about your plan (Optional)" /></label>
            <button className="button button-primary franchise-submit" type="submit"><Icon name="send" size={14} /> Submit Franchise Inquiry</button>
            <p className="franchise-form-disclaimer" role="status" aria-live="polite">
              {formNotice || 'Static website preview: inquiry details are not sent.'}
            </p>
          </form>
        </aside>
      </section>

      <section className="franchise-final-cta">
        <img src={photo('photo-1509042239860-f550ce710b93', 650)} alt="Freshly brewed coffee served at a cafe" loading="lazy" />
        <div>
          <h2>Ready to Own an Urban Cafe?</h2>
          <p>Join a growing network of cafe owners and bring great food experiences to your city.</p>
        </div>
        <a className="button button-primary" href="#inquiry">Apply for Franchise <Icon name="arrow" size={14} /></a>
      </section>
    </main>
  )
}
