import { useEffect, useId, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { siteLinks } from '../config/siteLinks'
import { BOROUGH_LIST, getBoroughDisplayName } from '../constants/boroughs'

const FEEDBACK_TYPES = [
    {
        id: 'idea',
        label: 'Feature Idea',
        description: 'Suggest a new capability for maps, forecasts, or future cities.',
        placeholder: 'Describe the idea, what problem it solves, and where in CitySense it would fit.',
    },
    {
        id: 'bug',
        label: 'Bug or Glitch',
        description: 'Flag something broken, slow, or behaving unexpectedly.',
        placeholder: 'Tell us what happened, what you expected to happen, and the device or browser you used.',
    },
    {
        id: 'prediction',
        label: 'Prediction Quality',
        description: 'Note an estimate from R2-D2 that felt unclear or surprising.',
        placeholder: 'Share what felt off about the risk level or probability for the selected place and hour.',
    },
    {
        id: 'usability',
        label: 'Usability & Clarity',
        description: 'Point out confusing wording, navigation friction, or layout issues.',
        placeholder: 'Which part felt hard to read or use, and what would make it clearer?',
    },
]

const PRODUCT_AREAS = [
    'Entire platform',
    'Hero & Navigation',
    'Explore NYC Map',
    'Search Bar',
    'Prediction Page',
    'About & How It Works',
    'Help / Contact Pages',
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function FeedbackPage() {
    const [selectedType, setSelectedType] = useState(FEEDBACK_TYPES[0].id)
    const [area, setArea] = useState(PRODUCT_AREAS[0])
    const [borough, setBorough] = useState('')
    const [timeContext, setTimeContext] = useState('')
    const [feedbackText, setFeedbackText] = useState('')
    const [replyEmail, setReplyEmail] = useState('')
    const [errors, setErrors] = useState({})
    const [submitState, setSubmitState] = useState('idle') // idle | drafted | error
    const [submitError, setSubmitError] = useState('')
    const [copiedDraft, setCopiedDraft] = useState(false)

    const areaId = useId()
    const boroughId = useId()
    const timeContextId = useId()
    const feedbackId = useId()
    const emailId = useId()

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'auto' })
    }, [])

    const activeType = FEEDBACK_TYPES.find((item) => item.id === selectedType) || FEEDBACK_TYPES[0]

    function buildPayload() {
        const subject = `CitySense feedback: ${activeType.label}`
        const lines = [
            `Feedback type: ${activeType.label}`,
            `Area: ${area}`,
        ]
        if (selectedType === 'prediction') {
            if (borough) lines.push(`Borough: ${getBoroughDisplayName(borough)}`)
            if (timeContext.trim()) lines.push(`Date/time noted: ${timeContext.trim()}`)
        }
        if (replyEmail.trim()) {
            lines.push(`Optional reply email: ${replyEmail.trim()}`)
        }
        lines.push('', feedbackText.trim())
        const body = lines.join('\n')

        return {
            subject,
            body,
            href: `mailto:${encodeURIComponent(siteLinks.contactEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
        }
    }

    function validate() {
        const nextErrors = {}
        if (feedbackText.trim().length < 12) {
            nextErrors.feedback = 'Please share a bit more detail (at least 12 characters).'
        }
        if (replyEmail.trim() && !EMAIL_PATTERN.test(replyEmail.trim())) {
            nextErrors.email = 'Please enter a valid email address or leave this field blank.'
        }
        return nextErrors
    }

    function handleSubmit(event) {
        event.preventDefault()
        setCopiedDraft(false)

        const nextErrors = validate()
        setErrors(nextErrors)
        if (Object.keys(nextErrors).length > 0) {
            setSubmitState('error')
            setSubmitError('Please fix the highlighted fields before preparing your feedback.')
            return
        }

        if (!siteLinks.contactEmail) {
            setSubmitState('error')
            setSubmitError('Feedback submission is not configured because no contact email address is set.')
            return
        }

        setSubmitError('')
        const payload = buildPayload()
        window.location.href = payload.href
        setSubmitState('drafted')
    }

    async function handleCopyFeedback() {
        const payload = buildPayload()
        const fullText = `To: ${siteLinks.contactEmail}\nSubject: ${payload.subject}\n\n${payload.body}`
        try {
            await navigator.clipboard.writeText(fullText)
            setCopiedDraft(true)
        } catch {
            setCopiedDraft(false)
        }
    }

    function resetForm() {
        setFeedbackText('')
        setBorough('')
        setTimeContext('')
        setErrors({})
        setSubmitError('')
        setCopiedDraft(false)
        setSubmitState('idle')
    }

    const draftPayload = submitState === 'drafted' ? buildPayload() : null

    return (
        <div className="site-shell cs-support-shell" id="top">
            <Navbar />

            <main className="cs-sup-main cs-feedback-main" aria-labelledby="feedback-page-title">
                {/* Warm Antique Header Band */}
                <header className="cs-feedback-masthead">
                    <div className="cs-sup-container cs-feedback-container">
                        <nav className="cs-sup-breadcrumb" aria-label="Breadcrumb">
                            <Link to="/#top">Home</Link>
                            <span aria-hidden="true">/</span>
                            <span aria-current="page">Send Feedback</span>
                        </nav>

                        <p className="cs-sup-kicker">Product Feedback</p>
                        <h1 id="feedback-page-title" className="cs-sup-display">
                            Help shape CitySense.
                        </h1>
                        <p className="cs-sup-lead">
                            Share an idea, flag friction on the map, or point out an unexpected prediction. Real observations from people using CitySense directly guide what improves next.
                        </p>
                    </div>
                </header>

                {/* Guided Single-Column Composer */}
                <section className="cs-sup-container cs-feedback-container cs-feedback-body" aria-label="Feedback submission form">
                    {submitState === 'drafted' && draftPayload ? (
                        <div className="cs-sup-confirmation cs-feedback-confirmation" role="status" aria-live="polite">
                            <p className="cs-sup-confirmation-kicker">Feedback draft ready</p>
                            <h2>Thank you for taking the time to write</h2>
                            <p>
                                Your email client should now be open with your <strong>{activeType.label}</strong> note addressed to {siteLinks.contactEmail}. Send it there to share your feedback.
                            </p>

                            <dl className="cs-draft-summary">
                                <div>
                                    <dt>Type</dt>
                                    <dd>{activeType.label}</dd>
                                </div>
                                <div>
                                    <dt>Area</dt>
                                    <dd>{area}</dd>
                                </div>
                                {selectedType === 'prediction' && borough && (
                                    <div>
                                        <dt>Borough</dt>
                                        <dd>{getBoroughDisplayName(borough)}</dd>
                                    </div>
                                )}
                            </dl>

                            <div className="cs-sup-confirmation-actions">
                                <a href={draftPayload.href} className="cs-sup-btn cs-sup-btn--primary">
                                    Open mail app again
                                </a>
                                <button type="button" className="cs-sup-btn cs-sup-btn--secondary" onClick={handleCopyFeedback}>
                                    {copiedDraft ? 'Feedback copied' : 'Copy formatted note'}
                                </button>
                                <button type="button" className="cs-sup-inline-btn" onClick={resetForm}>
                                    Send another note
                                </button>
                            </div>
                        </div>
                    ) : (
                        <form className="cs-feedback-form" onSubmit={handleSubmit} noValidate>
                            {submitError && (
                                <div className="cs-sup-alert" role="alert">
                                    {submitError}
                                </div>
                            )}

                            {/* Step 01: Type of Feedback */}
                            <fieldset className="cs-feedback-step">
                                <legend className="cs-feedback-step-legend">
                                    <span className="cs-feedback-step-num tabular-nums">01</span>
                                    <span>What kind of feedback are you sharing?</span>
                                </legend>
                                <div className="cs-feedback-type-grid">
                                    {FEEDBACK_TYPES.map((type) => {
                                        const isSelected = selectedType === type.id
                                        return (
                                            <button
                                                key={type.id}
                                                type="button"
                                                className={`cs-feedback-type-card${isSelected ? ' is-selected' : ''}`}
                                                aria-pressed={isSelected}
                                                onClick={() => setSelectedType(type.id)}
                                            >
                                                <span className="cs-feedback-type-title">{type.label}</span>
                                                <span className="cs-feedback-type-desc">{type.description}</span>
                                            </button>
                                        )
                                    })}
                                </div>
                            </fieldset>

                            {/* Step 02: Where in CitySense (Optional Context) */}
                            <fieldset className="cs-feedback-step">
                                <legend className="cs-feedback-step-legend">
                                    <span className="cs-feedback-step-num tabular-nums">02</span>
                                    <span>Where did you notice this? <span className="cs-feedback-optional">(Optional)</span></span>
                                </legend>

                                <div className="cs-feedback-context-grid">
                                    <div className="cs-sup-field">
                                        <label htmlFor={areaId}>Area of CitySense</label>
                                        <select
                                            id={areaId}
                                            value={area}
                                            onChange={(event) => setArea(event.target.value)}
                                        >
                                            {PRODUCT_AREAS.map((item) => (
                                                <option key={item} value={item}>
                                                    {item}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {selectedType === 'prediction' && (
                                        <>
                                            <div className="cs-sup-field">
                                                <label htmlFor={boroughId}>NYC borough</label>
                                                <select
                                                    id={boroughId}
                                                    value={borough}
                                                    onChange={(event) => setBorough(event.target.value)}
                                                >
                                                    <option value="">Not specified</option>
                                                    {BOROUGH_LIST.map((item) => (
                                                        <option key={item} value={item}>
                                                            {getBoroughDisplayName(item)}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div className="cs-sup-field">
                                                <label htmlFor={timeContextId}>Date and hour checked</label>
                                                <input
                                                    id={timeContextId}
                                                    type="text"
                                                    value={timeContext}
                                                    onChange={(event) => setTimeContext(event.target.value)}
                                                    placeholder="e.g. Saturday at 9 PM"
                                                />
                                            </div>
                                        </>
                                    )}
                                </div>
                            </fieldset>

                            {/* Step 03: Feedback Text */}
                            <fieldset className="cs-feedback-step">
                                <legend className="cs-feedback-step-legend">
                                    <span className="cs-feedback-step-num tabular-nums">03</span>
                                    <span>Tell us more</span>
                                </legend>

                                <div className="cs-sup-field">
                                    <div className="cs-sup-label-row">
                                        <label htmlFor={feedbackId}>{activeType.label} details</label>
                                        <span className="cs-sup-hint tabular-nums">{feedbackText.trim().length} chars</span>
                                    </div>
                                    <textarea
                                        id={feedbackId}
                                        rows={6}
                                        value={feedbackText}
                                        onChange={(event) => {
                                            setFeedbackText(event.target.value)
                                            if (errors.feedback) {
                                                setErrors((prev) => ({ ...prev, feedback: undefined }))
                                                setSubmitError('')
                                                setSubmitState('idle')
                                            }
                                        }}
                                        placeholder={activeType.placeholder}
                                        aria-invalid={errors.feedback ? 'true' : undefined}
                                        aria-describedby={errors.feedback ? 'feedback-error-text' : undefined}
                                        required
                                    />
                                    {errors.feedback && (
                                        <p id="feedback-error-text" className="cs-sup-error" role="alert">
                                            {errors.feedback}
                                        </p>
                                    )}
                                </div>

                                <div className="cs-sup-field cs-feedback-reply-field">
                                    <label htmlFor={emailId}>
                                        Email address <span className="cs-feedback-optional">(Optional, if you want a reply)</span>
                                    </label>
                                    <input
                                        id={emailId}
                                        type="email"
                                        value={replyEmail}
                                        onChange={(event) => {
                                            setReplyEmail(event.target.value)
                                            if (errors.email) {
                                                setErrors((prev) => ({ ...prev, email: undefined }))
                                                setSubmitError('')
                                                setSubmitState('idle')
                                            }
                                        }}
                                        placeholder="you@example.com"
                                        autoComplete="email"
                                        aria-invalid={errors.email ? 'true' : undefined}
                                        aria-describedby={errors.email ? 'feedback-error-email' : undefined}
                                    />
                                    {errors.email && (
                                        <p id="feedback-error-email" className="cs-sup-error" role="alert">
                                            {errors.email}
                                        </p>
                                    )}
                                </div>
                            </fieldset>

                            <div className="cs-sup-form-footer">
                                <button type="submit" className="cs-sup-btn cs-sup-btn--primary">
                                    Prepare feedback email
                                </button>
                                <p className="cs-sup-disclaimer">
                                    Submitting opens a pre-filled draft in your mail app. CitySense does not store feedback directly on this site yet.
                                </p>
                            </div>
                        </form>
                    )}

                    <footer className="cs-feedback-foot">
                        <p>
                            Prefer to file a public bug or track development?{' '}
                            <a href={siteLinks.repository} target="_blank" rel="noreferrer" className="cs-sup-text-link">
                                Open CitySense on GitHub <span aria-hidden="true">↗</span>
                            </a>
                        </p>
                        <p>
                            Need a direct conversation instead?{' '}
                            <Link to="/contact" className="cs-sup-text-link">
                                Go to Contact Us <span aria-hidden="true">→</span>
                            </Link>
                        </p>
                    </footer>
                </section>
            </main>

            <Footer />
        </div>
    )
}

export default FeedbackPage
