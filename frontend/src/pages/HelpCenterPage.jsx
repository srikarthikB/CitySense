import { useEffect, useId, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { siteLinks } from '../config/siteLinks'

const HELP_TOPICS = [
    { id: 'all', index: '00', label: 'All Topics' },
    { id: 'getting-started', index: '01', label: 'Getting Started' },
    { id: 'maps', index: '02', label: 'Maps & Locations' },
    { id: 'predictions', index: '03', label: 'Predictions & R2-D2' },
    { id: 'data', index: '04', label: 'Data & Limitations' },
    { id: 'troubleshooting', index: '05', label: 'Troubleshooting' },
]

const FAQ_ITEMS = [
    {
        id: 'what-is-citysense',
        topic: 'getting-started',
        topicLabel: 'Getting Started',
        question: 'What does CitySense do?',
        answer:
            'CitySense helps you explore New York City locations and estimate expected crime risk for a chosen date and hour. It uses historical patterns learned by R2-D2 from five years of public NYC crime records (2020 to 2025).',
    },
    {
        id: 'supported-cities',
        topic: 'getting-started',
        topicLabel: 'Getting Started',
        question: 'Which cities are supported right now?',
        answer:
            'CitySense currently focuses exclusively on New York City across all five boroughs: Manhattan, Brooklyn, Queens, The Bronx, and Staten Island. Support for additional cities depends on the availability of well-documented public crime datasets.',
    },
    {
        id: 'how-to-pick-location',
        topic: 'maps',
        topicLabel: 'Maps & Locations',
        question: 'How do I select a location on the map?',
        answer:
            'Start on the Explore NYC map. You can either search for a street, landmark, or address using the search bar, or click a borough to zoom into street-level detail and click directly on the map. Your exact geographic coordinates are saved for the prediction step.',
    },
    {
        id: 'why-outside-borough-error',
        topic: 'maps',
        topicLabel: 'Maps & Locations',
        question: 'Why does the map ask me to stay inside the selected borough?',
        answer:
            'When you zoom into a borough detail view, clicks are validated against that borough boundary so your selected coordinates match the area you are exploring. Switch to another borough or click "Back to boroughs" to pick a point elsewhere in NYC.',
    },
    {
        id: 'how-r2d2-works',
        topic: 'predictions',
        topicLabel: 'Predictions & R2-D2',
        question: 'How does R2-D2 calculate a risk prediction?',
        answer:
            'Once you choose a location, date, and hour, the frontend sends your coordinates and time details to the FastAPI prediction backend. R2-D2, trained with XGBoost on 2020 to 2025 NYC crime records, returns an estimated probability and groups it into Low, Medium, or High risk.',
    },
    {
        id: 'time-zone-dates',
        topic: 'predictions',
        topicLabel: 'Predictions & R2-D2',
        question: 'Which dates and time zone are used for predictions?',
        answer:
            'The Prediction page uses New York time (America/New_York) and allows you to pick today or a future date along with an hour on a 12-hour AM/PM selector. Past dates are automatically reset to the current date in New York.',
    },
    {
        id: 'historical-vs-live',
        topic: 'data',
        topicLabel: 'Data & Limitations',
        question: 'Are predictions based on live crime incidents?',
        answer:
            'No. CitySense estimates expected risk using historical patterns from publicly available NYC crime data spanning 2020 to 2025. Results are informational forecasts rather than live police reports or guarantees of future safety.',
    },
    {
        id: 'daily-overview-unavailable',
        topic: 'data',
        topicLabel: 'Data & Limitations',
        question: 'Why do the daily forecast outlook cards say "Unavailable"?',
        answer:
            'Citywide daily outlook and highest-risk borough summaries are not connected to a live backend endpoint yet. Individual location- and time-specific predictions remain available once you select a point and proceed to the Prediction page.',
    },
    {
        id: 'prediction-service-error',
        topic: 'troubleshooting',
        topicLabel: 'Troubleshooting',
        question: 'What should I do if I see "Unable to connect to the prediction service"?',
        answer:
            'That message appears when the frontend cannot reach the FastAPI backend. Check your connection and confirm the local prediction service is running if you are testing CitySense locally. If the issue persists, send a report below or email us via Contact Us.',
    },
    {
        id: 'search-results-empty',
        topic: 'troubleshooting',
        topicLabel: 'Troubleshooting',
        question: 'My address search did not find the place I typed. What can I try?',
        answer:
            'Search uses Photon geocoding across New York City. Try a shorter street name, neighborhood, or nearby landmark, or zoom directly into the borough on the interactive Leaflet map and click the spot manually.',
    },
]

const ISSUE_CATEGORIES = ['Bug Report', 'Incorrect Prediction', 'Map Issue', 'General Complaint', 'Other']

function HelpCenterPage() {
    const [activeTopic, setActiveTopic] = useState('all')
    const [searchQuery, setSearchQuery] = useState('')
    const [openFaqId, setOpenFaqId] = useState(FAQ_ITEMS[0].id)

    // Preserved issue report form (from the original /help page)
    const [category, setCategory] = useState(ISSUE_CATEGORIES[0])
    const [message, setMessage] = useState('')
    const [reportError, setReportError] = useState('')
    const [reportStatus, setReportStatus] = useState('idle') // idle | drafted | error
    const [copiedDraft, setCopiedDraft] = useState(false)

    const searchInputId = useId()
    const categoryId = useId()
    const messageId = useId()

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'auto' })
    }, [])

    const topicCounts = useMemo(() => {
        const counts = { all: FAQ_ITEMS.length }
        for (const item of FAQ_ITEMS) {
            counts[item.topic] = (counts[item.topic] || 0) + 1
        }
        return counts
    }, [])

    const filteredFaqs = useMemo(() => {
        const query = searchQuery.trim().toLowerCase()
        return FAQ_ITEMS.filter((item) => {
            const matchesTopic = activeTopic === 'all' || item.topic === activeTopic
            if (!matchesTopic) return false
            if (!query) return true
            return (
                item.question.toLowerCase().includes(query) ||
                item.answer.toLowerCase().includes(query) ||
                item.topicLabel.toLowerCase().includes(query)
            )
        })
    }, [activeTopic, searchQuery])

    function handleTopicSelect(topicId) {
        setActiveTopic(topicId)
        const firstMatch = FAQ_ITEMS.find((item) => topicId === 'all' || item.topic === topicId)
        if (firstMatch) setOpenFaqId(firstMatch.id)
    }

    function handleClearSearch() {
        setSearchQuery('')
        setActiveTopic('all')
    }

    function buildReportDraft() {
        const subject = `CitySense support: ${category}`
        const body = `Category: ${category}\n\n${message.trim()}`
        return { subject, body }
    }

    function handleReportSubmit(event) {
        event.preventDefault()
        setCopiedDraft(false)

        if (message.trim().length < 10) {
            setReportError('Please include at least 10 characters describing the issue so we can understand it.')
            setReportStatus('error')
            return
        }

        if (!siteLinks.contactEmail) {
            setReportError('Your message was not sent because a contact email address is not configured yet.')
            setReportStatus('error')
            return
        }

        setReportError('')
        const { subject, body } = buildReportDraft()
        window.location.href = `mailto:${encodeURIComponent(siteLinks.contactEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
        setReportStatus('drafted')
    }

    async function handleCopyDraft() {
        const { subject, body } = buildReportDraft()
        const fullText = `To: ${siteLinks.contactEmail}\nSubject: ${subject}\n\n${body}`
        try {
            await navigator.clipboard.writeText(fullText)
            setCopiedDraft(true)
        } catch {
            setCopiedDraft(false)
        }
    }

    const activeTopicLabel = HELP_TOPICS.find((t) => t.id === activeTopic)?.label || 'All Topics'

    return (
        <div className="site-shell cs-support-shell" id="top">
            <Navbar />

            <main className="cs-sup-main cs-help-main" aria-labelledby="help-page-title">
                {/* Masthead & Instant Search */}
                <header className="cs-help-masthead">
                    <div className="cs-sup-container">
                        <nav className="cs-sup-breadcrumb" aria-label="Breadcrumb">
                            <Link to="/#top">Home</Link>
                            <span aria-hidden="true">/</span>
                            <span aria-current="page">Help Center</span>
                        </nav>

                        <div className="cs-help-masthead-grid">
                            <div className="cs-help-masthead-copy">
                                <p className="cs-sup-kicker">Reference &amp; Support</p>
                                <h1 id="help-page-title" className="cs-sup-display">
                                    Help Center
                                </h1>
                                <p className="cs-sup-lead">
                                    Practical answers on selecting NYC locations, interpreting R2-D2 forecasts, and resolving common issues.
                                </p>
                            </div>

                            <div className="cs-help-search-block">
                                <label htmlFor={searchInputId} className="cs-help-search-label">
                                    Search help articles
                                </label>
                                <div className="cs-help-search-wrap">
                                    <svg className="cs-help-search-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                                        <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.4" />
                                        <line x1="13.2" y1="13.2" x2="17" y2="17" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
                                    </svg>
                                    <input
                                        id={searchInputId}
                                        type="search"
                                        className="cs-help-search-input"
                                        value={searchQuery}
                                        onChange={(event) => setSearchQuery(event.target.value)}
                                        placeholder="Try boroughs, time zone, XGBoost, or connection..."
                                        autoComplete="off"
                                    />
                                    {searchQuery && (
                                        <button
                                            type="button"
                                            className="cs-help-search-clear"
                                            onClick={() => setSearchQuery('')}
                                            aria-label="Clear search query"
                                        >
                                            Clear
                                        </button>
                                    )}
                                </div>
                                <p className="cs-help-search-meta tabular-nums" role="status" aria-live="polite">
                                    {filteredFaqs.length} {filteredFaqs.length === 1 ? 'entry' : 'entries'} shown
                                    {activeTopic !== 'all' ? ` in ${activeTopicLabel}` : ''}
                                </p>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Two-Column Editorial Documentation Area */}
                <section className="cs-sup-container cs-help-body" aria-label="Help topics and answers">
                    <aside className="cs-help-sidebar" aria-label="Filter by topic">
                        <p className="cs-help-sidebar-heading">Topics</p>
                        <ul className="cs-help-topic-list">
                            {HELP_TOPICS.map((topic) => {
                                const isActive = activeTopic === topic.id
                                return (
                                    <li key={topic.id}>
                                        <button
                                            type="button"
                                            className={`cs-help-topic-btn${isActive ? ' is-active' : ''}`}
                                            aria-pressed={isActive}
                                            onClick={() => handleTopicSelect(topic.id)}
                                        >
                                            <span className="cs-help-topic-left">
                                                <span className="cs-help-topic-index tabular-nums">{topic.index}</span>
                                                <span className="cs-help-topic-label">{topic.label}</span>
                                            </span>
                                            <span className="cs-help-topic-count tabular-nums">
                                                {topicCounts[topic.id] || 0}
                                            </span>
                                        </button>
                                    </li>
                                )
                            })}
                        </ul>

                        <div className="cs-help-sidebar-note">
                            <p className="cs-help-sidebar-note-title">Need a direct answer?</p>
                            <p className="cs-help-sidebar-note-copy">
                                If your question is not listed here, reach out through Contact Us or report a bug below.
                            </p>
                            <Link className="cs-sup-text-link" to="/contact">
                                Go to Contact Us <span aria-hidden="true">→</span>
                            </Link>
                        </div>
                    </aside>

                    <div className="cs-help-content-col">
                        <div className="cs-help-ledger-head">
                            <h2>{searchQuery.trim() ? 'Matching answers' : activeTopicLabel}</h2>
                            {(activeTopic !== 'all' || searchQuery.trim()) && (
                                <button type="button" className="cs-sup-inline-btn" onClick={handleClearSearch}>
                                    Reset filters
                                </button>
                            )}
                        </div>

                        {filteredFaqs.length === 0 ? (
                            <div className="cs-help-empty" role="status">
                                <h3>No matching entries found</h3>
                                <p>
                                    No help articles matched &ldquo;{searchQuery.trim()}&rdquo;. Try a shorter keyword, switch back to All Topics, or contact us directly.
                                </p>
                                <div className="cs-help-empty-actions">
                                    <button type="button" className="cs-sup-btn cs-sup-btn--secondary" onClick={handleClearSearch}>
                                        Show all topics
                                    </button>
                                    <Link className="cs-sup-btn cs-sup-btn--primary" to="/contact">
                                        Contact Us
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            <div className="cs-faq-list">
                                {filteredFaqs.map((item, idx) => {
                                    const isOpen = openFaqId === item.id
                                    const panelId = `faq-panel-${item.id}`
                                    const btnId = `faq-btn-${item.id}`
                                    return (
                                        <article key={item.id} className={`cs-faq-item${isOpen ? ' is-open' : ''}`}>
                                            <h3 className="cs-faq-heading">
                                                <button
                                                    id={btnId}
                                                    type="button"
                                                    className="cs-faq-trigger"
                                                    aria-expanded={isOpen}
                                                    aria-controls={panelId}
                                                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                                                >
                                                    <span className="cs-faq-trigger-meta">
                                                        <span className="cs-faq-num tabular-nums">
                                                            {String(idx + 1).padStart(2, '0')}
                                                        </span>
                                                        <span className="cs-faq-topic">{item.topicLabel}</span>
                                                    </span>
                                                    <span className="cs-faq-question">{item.question}</span>
                                                    <span className="cs-faq-toggle-glyph" aria-hidden="true">
                                                        {isOpen ? '−' : '+'}
                                                    </span>
                                                </button>
                                            </h3>
                                            <div
                                                id={panelId}
                                                role="region"
                                                aria-labelledby={btnId}
                                                className="cs-faq-panel"
                                                hidden={!isOpen}
                                            >
                                                <p>{item.answer}</p>
                                            </div>
                                        </article>
                                    )
                                })}
                            </div>
                        )}

                        {/* Preserved Issue Reporting Flow */}
                        <section className="cs-help-report" id="report-issue" aria-labelledby="report-issue-title">
                            <div className="cs-help-report-head">
                                <p className="cs-sup-kicker">Issue Reporting</p>
                                <h2 id="report-issue-title" className="cs-sup-section-title">
                                    Still running into a problem?
                                </h2>
                                <p className="cs-help-report-intro">
                                    Describe a bug, map error, or unexpected prediction below. Submitting prepares an email draft in your default mail app addressed to CitySense support.
                                </p>
                            </div>

                            {reportStatus === 'drafted' ? (
                                <div className="cs-sup-confirmation" role="status" aria-live="polite">
                                    <p className="cs-sup-confirmation-kicker">Draft prepared</p>
                                    <h3>Your email draft should now be open</h3>
                                    <p>
                                        Complete and send the message in your mail app to finish submitting your report under <strong>{category}</strong>. If nothing opened, copy the formatted text below.
                                    </p>
                                    <div className="cs-sup-confirmation-actions">
                                        <button type="button" className="cs-sup-btn cs-sup-btn--primary" onClick={handleCopyDraft}>
                                            {copiedDraft ? 'Copied report text' : 'Copy report text'}
                                        </button>
                                        <button
                                            type="button"
                                            className="cs-sup-btn cs-sup-btn--secondary"
                                            onClick={() => {
                                                setReportStatus('idle')
                                                setMessage('')
                                                setCopiedDraft(false)
                                            }}
                                        >
                                            Report another issue
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <form className="cs-help-report-form" onSubmit={handleReportSubmit} noValidate>
                                    <div className="cs-sup-field">
                                        <label htmlFor={categoryId}>Issue category</label>
                                        <select
                                            id={categoryId}
                                            value={category}
                                            onChange={(event) => setCategory(event.target.value)}
                                        >
                                            {ISSUE_CATEGORIES.map((item) => (
                                                <option key={item} value={item}>
                                                    {item}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="cs-sup-field">
                                        <div className="cs-sup-label-row">
                                            <label htmlFor={messageId}>Describe the issue</label>
                                            <span className="cs-sup-hint tabular-nums">{message.trim().length} chars</span>
                                        </div>
                                        <textarea
                                            id={messageId}
                                            rows={5}
                                            value={message}
                                            onChange={(event) => {
                                                setMessage(event.target.value)
                                                if (reportError) {
                                                    setReportError('')
                                                    setReportStatus('idle')
                                                }
                                            }}
                                            placeholder="Include what you tried to do, which borough or page you were on, and any error message shown."
                                            aria-invalid={reportStatus === 'error' ? 'true' : undefined}
                                            aria-describedby={reportError ? 'help-report-error' : undefined}
                                            required
                                        />
                                        {reportError && (
                                            <p id="help-report-error" className="cs-sup-error" role="alert">
                                                {reportError}
                                            </p>
                                        )}
                                    </div>

                                    <div className="cs-sup-form-footer">
                                        <button type="submit" className="cs-sup-btn cs-sup-btn--primary">
                                            Prepare issue email
                                        </button>
                                        <p className="cs-sup-disclaimer">
                                            Opens your mail client with a pre-filled draft.
                                        </p>
                                    </div>
                                </form>
                            )}
                        </section>
                    </div>
                </section>

                {/* Quiet Cross-Link Strip */}
                <section className="cs-help-handoff" aria-label="Additional support options">
                    <div className="cs-sup-container cs-help-handoff-inner">
                        <div>
                            <p className="cs-sup-kicker">Other Channels</p>
                            <h2 className="cs-help-handoff-title">Looking to talk directly or share an idea?</h2>
                        </div>
                        <div className="cs-help-handoff-links">
                            <Link className="cs-sup-btn cs-sup-btn--primary" to="/contact">
                                Contact Us
                            </Link>
                            <Link className="cs-sup-btn cs-sup-btn--secondary" to="/feedback">
                                Send Feedback
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    )
}

export default HelpCenterPage
