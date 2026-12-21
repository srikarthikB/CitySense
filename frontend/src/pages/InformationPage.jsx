import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Footer from '../components/Footer'
import Navbar from '../components/Navbar'
import AboutSectionNav from '../components/about/AboutSectionNav'
import HowItWorksSection from '../components/about/HowItWorksSection'
import NycCartographyMap from '../components/about/NycCartographyMap'
import { siteLinks } from '../config/siteLinks'
import heroImage from '../assets/citysense-hero.png'
import './InformationPage.css'

function R2D2Mark() {
    return (
        <svg className="cs-system-emblem" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <rect x="3" y="3" width="22" height="22" rx="2" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="14" cy="12" r="4" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="14" cy="12" r="1.4" fill="currentColor" />
            <line x1="8" y1="20" x2="20" y2="20" stroke="currentColor" strokeWidth="1.2" />
            <line x1="11" y1="23" x2="17" y2="23" stroke="currentColor" strokeWidth="1.2" />
        </svg>
    )
}

function C3POMark() {
    return (
        <svg className="cs-system-emblem" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <rect x="3" y="3" width="22" height="22" rx="2" stroke="currentColor" strokeWidth="1.2" />
            <line x1="8" y1="14" x2="8" y2="14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
            <line x1="11" y1="10" x2="11" y2="18" stroke="currentColor" strokeWidth="1.3" />
            <line x1="14" y1="7.5" x2="14" y2="20.5" stroke="currentColor" strokeWidth="1.3" />
            <line x1="17" y1="11" x2="17" y2="17" stroke="currentColor" strokeWidth="1.3" />
            <line x1="20" y1="13" x2="20" y2="15" stroke="currentColor" strokeWidth="1.3" />
        </svg>
    )
}

const DEVELOPER_LINKS = [
    {
        label: 'GitHub',
        href: siteLinks.githubProfile,
        handle: '@srikarthikB',
        icon: (
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 2.8a7.2 7.2 0 0 0-2.3 14c.4.1.5-.2.5-.4v-1.4c-2 .4-2.4-.8-2.4-.8-.3-.8-.8-1-0.8-1-.7-.5.1-.5.1-.5.7 0 1.1.8 1.1.8.7 1.1 1.7.8 2.1.6.1-.5.3-.8.5-1-1.6-.2-3.3-.8-3.3-3.6 0-.8.3-1.4.8-1.9-.1-.2-.4-1 .1-2 0 0 .6-.2 2 0a7 7 0 0 1 3.7 0c1.4-.2 2 0 2 0 .5 1 .2 1.8.1 2 .5.5.8 1.1.8 1.9 0 2.8-1.7 3.4-3.3 3.6.3.2.5.6.5 1.2v1.8c0 .2.1.5.5.4A7.2 7.2 0 0 0 10 2.8Z" />
            </svg>
        ),
    },
    {
        label: 'LinkedIn',
        href: siteLinks.linkedin,
        handle: 'B. Sri Karthik',
        icon: (
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 7.5v8M4 4.7v.1M8.1 15.5v-8h3.1v1.2c.6-.9 1.5-1.4 2.7-1.4 2 0 3.1 1.3 3.1 3.6v4.6h-3.1v-4.1c0-1.1-.4-1.7-1.4-1.7s-1.5.7-1.5 1.8v4H8.1Z" />
            </svg>
        ),
    },
    {
        label: 'Instagram',
        href: siteLinks.instagram,
        handle: '@karthik__616',
        icon: (
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="14" height="14" rx="4" />
                <circle cx="10" cy="10" r="3.2" />
                <circle cx="14.7" cy="5.5" r="0.8" fill="currentColor" stroke="none" />
            </svg>
        ),
    },
]

function InformationPage() {
    const location = useLocation()

    useEffect(() => {
        const frame = window.requestAnimationFrame(() => {
            const targetId = location.hash
                ? location.hash.slice(1)
                : location.pathname === '/how-it-works'
                    ? 'how-it-works'
                    : null

            if (targetId) {
                document.getElementById(targetId)?.scrollIntoView({ block: 'start' })
            } else {
                window.scrollTo({ top: 0, behavior: 'auto' })
            }
        })
        return () => window.cancelAnimationFrame(frame)
    }, [location.pathname, location.hash])

    return (
        <div className="site-shell cs-information-page cs-about-page" id="top">
            <Navbar />

            <main className="cs-about-main" aria-label="About CitySense">
                {/* SECTION 1: ABOUT CITYSENSE */}
                <section id="about" className="cs-about-section cs-about-section--intro" aria-labelledby="about-title">
                    <div className="cs-about-hero-band">
                        <div className="cs-about-hero-media">
                            <img
                                src={heroImage}
                                alt="Archival aerial view of Manhattan and the East River from the CitySense visual archive"
                                className="cs-about-hero-img"
                                referrerPolicy="no-referrer"
                            />
                            <div className="cs-about-hero-scrim" aria-hidden="true" />
                            <div className="cs-about-hero-overlay">
                                <div className="cs-about-container">
                                    <p className="cs-about-kicker">Section 01 · About CitySense</p>
                                    <h1 id="about-title" className="cs-about-display">
                                        Understanding the past. Anticipating what&apos;s ahead.
                                    </h1>
                                    <div className="cs-about-meta-line">
                                        <span>New York City</span>
                                        <span aria-hidden="true">·</span>
                                        <span className="tabular-nums">2020 to 2025 Crime Data</span>
                                        <span aria-hidden="true">·</span>
                                        <span>R2-D2 Prediction Model</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <AboutSectionNav />

                    <div className="cs-about-container cs-about-body">
                        <div className="cs-editorial-opening">
                            <div className="cs-editorial-prose">
                                <p className="cs-editorial-lead">
                                    CitySense is a crime prediction platform built to help people understand the expected crime risk in a particular area. Currently focused on New York City, it uses machine learning to turn historical crime data into location- and time-specific predictions.
                                </p>
                                <p>
                                    At its core is R2-D2, our crime prediction model, trained on five years of New York City crime data (2020–2025). By analysing historical patterns, R2-D2 estimates the expected crime risk for a selected location, date and time.
                                </p>

                                <div className="cs-system-notes" aria-label="CitySense model and roadmap notes">
                                    <div className="cs-system-note cs-system-note--r2d2">
                                        <div className="cs-system-note-head">
                                            <R2D2Mark />
                                            <div>
                                                <span className="cs-system-name">R2-D2</span>
                                                <span className="cs-system-status">Active model · Crime prediction</span>
                                            </div>
                                        </div>
                                        <p>
                                            Trained on five years of NYC incident records to estimate expected crime risk from coordinates, date, and hour.
                                        </p>
                                    </div>

                                    <div className="cs-system-note cs-system-note--c3po">
                                        <div className="cs-system-note-head">
                                            <C3POMark />
                                            <div>
                                                <span className="cs-system-name">C-3PO</span>
                                                <span className="cs-system-status">Planned concept · Voice assistant</span>
                                            </div>
                                        </div>
                                        <p>
                                            A future voice-based AI assistant in exploration, aimed at making CitySense more conversational and interactive.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="cs-editorial-aside">
                                <NycCartographyMap
                                    variant="editorial"
                                    caption="Five supported boroughs rendered from CitySense's New York City boundary dataset."
                                />
                            </div>
                        </div>

                        <div className="cs-editorial-chapters">
                            <article className="cs-chapter-row">
                                <div className="cs-chapter-label">
                                    <span className="cs-chapter-index tabular-nums">1.1</span>
                                    <h2>Why New York City?</h2>
                                </div>
                                <div className="cs-chapter-copy">
                                    <p>
                                        New York City offers a particularly extensive and detailed collection of publicly available crime data. Its depth and documentation made it a suitable starting point for building and experimenting with a predictive model.
                                    </p>
                                    <p>
                                        But the idea behind CitySense goes beyond one city. I hope more cities make detailed, well-documented crime datasets publicly accessible. Better data can make it easier to develop models that are more useful and accurate.
                                    </p>
                                    <a
                                        className="cs-inline-ext-link"
                                        href={siteLinks.crimeDataset}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        View the public NYC crime dataset
                                        <span aria-hidden="true">↗</span>
                                    </a>
                                </div>
                            </article>

                            <article className="cs-chapter-row">
                                <div className="cs-chapter-label">
                                    <span className="cs-chapter-index tabular-nums">1.2</span>
                                    <h2>Why does it matter?</h2>
                                </div>
                                <div className="cs-chapter-copy">
                                    <p className="cs-chapter-pull">
                                        Historical crime statistics tell us what happened. They don&apos;t directly tell us what might happen next.
                                    </p>
                                    <p>
                                        Making sense of large datasets and identifying patterns takes time and technical work. CitySense aims to handle that processing through machine learning, giving users an accessible way to explore expected crime risk without having to analyse the data themselves.
                                    </p>
                                    <p>
                                        The goal isn&apos;t to benefit the developer alone. It&apos;s to create something that can be useful to people and society.
                                    </p>
                                </div>
                            </article>

                            <article className="cs-chapter-row">
                                <div className="cs-chapter-label">
                                    <span className="cs-chapter-index tabular-nums">1.3</span>
                                    <h2>Looking ahead</h2>
                                </div>
                                <div className="cs-chapter-copy">
                                    <p>
                                        CitySense is only the beginning. I hope to expand it to more cities as suitable datasets become available, introduce additional predictive models, and bring more functionality to the platform.
                                    </p>
                                    <p>
                                        One idea in the pipeline is C-3PO, a future voice-based AI assistant. Its exact capabilities are still being explored, but it represents the next step towards making CitySense more interactive.
                                    </p>
                                </div>
                            </article>
                        </div>
                    </div>
                </section>

                {/* SECTION 2: HOW IT WORKS */}
                <HowItWorksSection />

                {/* SECTION 3: ABOUT THE DEVELOPER */}
                <section id="developer" className="cs-about-section cs-about-section--developer" aria-labelledby="developer-title">
                    <div className="cs-about-container">
                        <div className="cs-developer-split">
                            <div className="cs-developer-copy">
                                <p className="cs-about-kicker">Section 03 · About the Developer</p>
                                <h2 id="developer-title" className="cs-section-heading">
                                    Built with curiosity. Driven by data.
                                </h2>
                                <p className="cs-developer-name">
                                    B. Sri Karthik
                                    <span className="cs-developer-sep" aria-hidden="true">·</span>
                                    <span className="cs-developer-degree">B.Tech in Computer Science &amp; AI, Class of 2028</span>
                                </p>
                                <div className="cs-developer-prose">
                                    <p>
                                        I&apos;m a B.Tech student specialising in Computer Science and Artificial Intelligence, graduating in 2028.
                                    </p>
                                    <p>
                                        I&apos;m interested in problem-solving, movies, superheroes, Star Wars, and building fun applications. While most of my earlier projects were driven by curiosity and the joy of building something new, CitySense gave me an opportunity to work on something with a larger purpose: creating technology that could benefit society.
                                    </p>
                                </div>

                                <div className="cs-developer-links" aria-label="Developer profiles">
                                    {DEVELOPER_LINKS.map((item) => (
                                        <a
                                            key={item.label}
                                            className="cs-developer-link"
                                            href={item.href}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            <span className="cs-developer-link-icon">{item.icon}</span>
                                            <span className="cs-developer-link-text">
                                                <span className="cs-developer-link-label">{item.label}</span>
                                                <span className="cs-developer-link-handle">{item.handle}</span>
                                            </span>
                                            <span className="cs-developer-link-arrow" aria-hidden="true">↗</span>
                                        </a>
                                    ))}
                                </div>

                                <div className="cs-developer-return">
                                    <Link className="cs-inline-ext-link" to="/#explore">
                                        Return to CitySense Explore
                                        <span aria-hidden="true">→</span>
                                    </Link>
                                </div>
                            </div>

                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    )
}

export default InformationPage
