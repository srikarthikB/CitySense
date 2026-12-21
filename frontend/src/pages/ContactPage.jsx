import { useEffect, useId, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { siteLinks } from '../config/siteLinks'

const CONTACT_REASONS = [
    'General Question',
    'Technical Support',
    'Data & Research',
    'Collaboration',
    'Press or Academic Inquiry',
    'Other',
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function ContactPage() {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [reason, setReason] = useState(CONTACT_REASONS[0])
    const [message, setMessage] = useState('')
    const [errors, setErrors] = useState({})
    const [submitState, setSubmitState] = useState('idle') // idle | drafted | error
    const [submitError, setSubmitError] = useState('')
    const [copiedEmail, setCopiedEmail] = useState(false)
    const [copiedDraft, setCopiedDraft] = useState(false)

    const nameId = useId()
    const emailId = useId()
    const reasonId = useId()
    const messageId = useId()

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'auto' })
    }, [])

    function validate() {
        const nextErrors = {}
        if (name.trim().length < 2) {
            nextErrors.name = 'Please enter your name.'
        }
        if (!EMAIL_PATTERN.test(email.trim())) {
            nextErrors.email = 'Please enter a valid email address so we can reply.'
        }
        if (message.trim().length < 15) {
            nextErrors.message = 'Please share a bit more detail (at least 15 characters).'
        }
        return nextErrors
    }

    function buildMailPayload() {
        const subject = `CitySense inquiry: ${reason}`
        const body = [
            `Name: ${name.trim()}`,
            `Reply email: ${email.trim()}`,
            `Topic: ${reason}`,
            '',
            message.trim(),
        ].join('\n')
        return {
            subject,
            body,
            href: `mailto:${encodeURIComponent(siteLinks.contactEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
        }
    }

    function handleSubmit(event) {
        event.preventDefault()
        setCopiedDraft(false)

        const nextErrors = validate()
        setErrors(nextErrors)
        if (Object.keys(nextErrors).length > 0) {
            setSubmitState('error')
            setSubmitError('Please review the highlighted fields before preparing your message.')
            return
        }

        if (!siteLinks.contactEmail) {
            setSubmitState('error')
            setSubmitError('Email contact is not configured yet. Please check back later or use the GitHub repository link.')
            return
        }

        setSubmitError('')
        const payload = buildMailPayload()
        window.location.href = payload.href
        setSubmitState('drafted')
    }

    async function handleCopyAddress() {
        if (!siteLinks.contactEmail) return
        try {
            await navigator.clipboard.writeText(siteLinks.contactEmail)
            setCopiedEmail(true)
            window.setTimeout(() => setCopiedEmail(false), 2500)
        } catch {
            setCopiedEmail(false)
        }
    }

    async function handleCopyDraft() {
        const payload = buildMailPayload()
        const fullText = `To: ${siteLinks.contactEmail}\nSubject: ${payload.subject}\n\n${payload.body}`
        try {
            await navigator.clipboard.writeText(fullText)
            setCopiedDraft(true)
        } catch {
            setCopiedDraft(false)
        }
    }

    function clearFieldError(field) {
        if (errors[field]) {
            setErrors((prev) => {
                const updated = { ...prev }
                delete updated[field]
                return updated
            })
        }
        if (submitState === 'error') {
            setSubmitError('')
            setSubmitState('idle')
        }
    }

    const draftPayload = submitState === 'drafted' ? buildMailPayload() : null

    return (
        <div className="site-shell cs-support-shell" id="top">
            <Navbar />

            <main className="cs-sup-main cs-contact-main" aria-labelledby="contact-page-title">
                <div className="cs-sup-container">
                    <nav className="cs-sup-breadcrumb" aria-label="Breadcrumb">
                        <Link to="/#top">Home</Link>
                        <span aria-hidden="true">/</span>
                        <span aria-current="page">Contact Us</span>
                    </nav>

                    <div className="cs-contact-layout">
                        {/* Left Column: Introduction & Verified Channels */}
                        <aside className="cs-contact-info" aria-label="Direct contact channels">
                            <p className="cs-sup-kicker">Direct Correspondence</p>
                            <h1 id="contact-page-title" className="cs-sup-display">
                                Contact Us
                            </h1>
                            <p className="cs-sup-lead">
                                Reach out with questions about CitySense, research or dataset discussions, collaboration ideas, or unresolved technical issues.
                            </p>

                            <dl className="cs-channel-list">
                                <div className="cs-channel-row">
                                    <dt>Email</dt>
                                    <dd>
                                        {siteLinks.contactEmail ? (
                                            <div className="cs-channel-email-group">
                                                <a href={`mailto:${siteLinks.contactEmail}`} className="cs-channel-value">
                                                    {siteLinks.contactEmail}
                                                </a>
                                                <button
                                                    type="button"
                                                    className="cs-sup-inline-btn"
                                                    onClick={handleCopyAddress}
                                                >
                                                    {copiedEmail ? 'Copied' : 'Copy address'}
                                                </button>
                                            </div>
                                        ) : (
                                            <span className="cs-channel-muted">Email contact is not configured yet.</span>
                                        )}
                                    </dd>
                                </div>

                                <div className="cs-channel-row">
                                    <dt>LinkedIn</dt>
                                    <dd>
                                        {siteLinks.linkedin ? (
                                            <a
                                                href={siteLinks.linkedin}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="cs-channel-link"
                                            >
                                                <span>B. Sri Karthik</span>
                                                <span aria-hidden="true">↗</span>
                                            </a>
                                        ) : (
                                            <span className="cs-channel-muted">LinkedIn profile is not configured yet.</span>
                                        )}
                                    </dd>
                                </div>

                                <div className="cs-channel-row">
                                    <dt>Source &amp; Issues</dt>
                                    <dd>
                                        <a
                                            href={siteLinks.repository}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="cs-channel-link"
                                        >
                                            <span>CitySense on GitHub</span>
                                            <span aria-hidden="true">↗</span>
                                        </a>
                                    </dd>
                                </div>
                            </dl>

                            <div className="cs-contact-routing">
                                <p className="cs-contact-routing-label">Quick detours</p>
                                <p>
                                    Looking for immediate answers on maps or predictions? Visit the{' '}
                                    <Link to="/help" className="cs-sup-text-link">Help Center</Link>.
                                </p>
                                <p>
                                    Have a product suggestion rather than an inquiry?{' '}
                                    <Link to="/feedback" className="cs-sup-text-link">Send Feedback</Link>.
                                </p>
                            </div>
                        </aside>

                        {/* Right Column: Structured Correspondence Form */}
                        <section className="cs-contact-form-panel" aria-labelledby="contact-form-heading">
                            <div className="cs-contact-panel-head">
                                <h2 id="contact-form-heading">Send a message</h2>
                                <p>
                                    All fields are used to compose a ready-to-send email draft addressed to {siteLinks.contactEmail || 'CitySense'}. Nothing is stored on this page.
                                </p>
                            </div>

                            {submitState === 'drafted' && draftPayload ? (
                                <div className="cs-sup-confirmation" role="status" aria-live="polite">
                                    <p className="cs-sup-confirmation-kicker">Draft ready</p>
                                    <h3>Your mail app should open with this message</h3>
                                    <p>
                                        Review the draft and click send in your email client to complete your inquiry.
                                    </p>

                                    <dl className="cs-draft-summary">
                                        <div>
                                            <dt>To</dt>
                                            <dd>{siteLinks.contactEmail}</dd>
                                        </div>
                                        <div>
                                            <dt>Subject</dt>
                                            <dd>{draftPayload.subject}</dd>
                                        </div>
                                        <div>
                                            <dt>From</dt>
                                            <dd>{name.trim()} · {email.trim()}</dd>
                                        </div>
                                    </dl>

                                    <div className="cs-sup-confirmation-actions">
                                        <a href={draftPayload.href} className="cs-sup-btn cs-sup-btn--primary">
                                            Open mail app again
                                        </a>
                                        <button type="button" className="cs-sup-btn cs-sup-btn--secondary" onClick={handleCopyDraft}>
                                            {copiedDraft ? 'Message copied' : 'Copy full message'}
                                        </button>
                                        <button
                                            type="button"
                                            className="cs-sup-inline-btn"
                                            onClick={() => {
                                                setSubmitState('idle')
                                                setMessage('')
                                                setCopiedDraft(false)
                                            }}
                                        >
                                            Write another message
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <form className="cs-contact-form" onSubmit={handleSubmit} noValidate>
                                    {submitError && (
                                        <div className="cs-sup-alert" role="alert">
                                            {submitError}
                                        </div>
                                    )}

                                    <div className="cs-contact-row-two">
                                        <div className="cs-sup-field">
                                            <label htmlFor={nameId}>Your name</label>
                                            <input
                                                id={nameId}
                                                type="text"
                                                value={name}
                                                onChange={(event) => {
                                                    setName(event.target.value)
                                                    clearFieldError('name')
                                                }}
                                                placeholder="Full name"
                                                autoComplete="name"
                                                aria-invalid={errors.name ? 'true' : undefined}
                                                aria-describedby={errors.name ? 'contact-error-name' : undefined}
                                                required
                                            />
                                            {errors.name && (
                                                <p id="contact-error-name" className="cs-sup-error" role="alert">
                                                    {errors.name}
                                                </p>
                                            )}
                                        </div>

                                        <div className="cs-sup-field">
                                            <label htmlFor={emailId}>Email address</label>
                                            <input
                                                id={emailId}
                                                type="email"
                                                value={email}
                                                onChange={(event) => {
                                                    setEmail(event.target.value)
                                                    clearFieldError('email')
                                                }}
                                                placeholder="you@example.com"
                                                autoComplete="email"
                                                aria-invalid={errors.email ? 'true' : undefined}
                                                aria-describedby={errors.email ? 'contact-error-email' : undefined}
                                                required
                                            />
                                            {errors.email && (
                                                <p id="contact-error-email" className="cs-sup-error" role="alert">
                                                    {errors.email}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="cs-sup-field">
                                        <label htmlFor={reasonId}>Reason for writing</label>
                                        <select
                                            id={reasonId}
                                            value={reason}
                                            onChange={(event) => setReason(event.target.value)}
                                        >
                                            {CONTACT_REASONS.map((option) => (
                                                <option key={option} value={option}>
                                                    {option}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="cs-sup-field">
                                        <div className="cs-sup-label-row">
                                            <label htmlFor={messageId}>Message</label>
                                            <span className="cs-sup-hint tabular-nums">{message.trim().length} chars</span>
                                        </div>
                                        <textarea
                                            id={messageId}
                                            rows={6}
                                            value={message}
                                            onChange={(event) => {
                                                setMessage(event.target.value)
                                                clearFieldError('message')
                                            }}
                                            placeholder="Tell us how we can help or what you would like to discuss."
                                            aria-invalid={errors.message ? 'true' : undefined}
                                            aria-describedby={errors.message ? 'contact-error-message' : undefined}
                                            required
                                        />
                                        {errors.message && (
                                            <p id="contact-error-message" className="cs-sup-error" role="alert">
                                                {errors.message}
                                            </p>
                                        )}
                                    </div>

                                    <div className="cs-sup-form-footer">
                                        <button type="submit" className="cs-sup-btn cs-sup-btn--primary">
                                            Prepare email message
                                        </button>
                                        <p className="cs-sup-disclaimer">
                                            Opens your default mail app to send directly.
                                        </p>
                                    </div>
                                </form>
                            )}
                        </section>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    )
}

export default ContactPage
