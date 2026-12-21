import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import citySenseLogo from '../assets/citysense-logo-mark.png'

function Arrow() {
    return (
        <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none">
            <path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
        </svg>
    )
}

function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [isExploreSectionActive, setIsExploreSectionActive] = useState(false)
    const menuButton = useRef(null)
    const location = useLocation()
    const navigate = useNavigate()

    useEffect(() => {
        const exploreSection = document.getElementById('explore')
        if (!exploreSection || typeof IntersectionObserver === 'undefined') return

        const tearOverlay = document.querySelector('.hero-tear-overlay')
        let exploreSectionIntersects = false
        const syncExploreSectionState = () => {
            const heroIsRevealed = !tearOverlay || tearOverlay.classList.contains('is-revealed')
            setIsExploreSectionActive(exploreSectionIntersects && heroIsRevealed)
        }

        const observer = new IntersectionObserver(([entry]) => {
            exploreSectionIntersects = entry.isIntersecting
            syncExploreSectionState()
        }, {
            rootMargin: '-84px 0px -55% 0px',
            threshold: 0
        })

        observer.observe(exploreSection)
        const revealObserver = tearOverlay ? new MutationObserver(syncExploreSectionState) : null
        revealObserver?.observe(tearOverlay, { attributes: true, attributeFilter: ['class'] })

        return () => {
            observer.disconnect()
            revealObserver?.disconnect()
        }
    }, [])

    const isExploreActive = location.pathname === '/' && isExploreSectionActive

    function scrollToTop(event) {
        event.preventDefault()
        setIsMenuOpen(false)
        navigate('/#top')
        const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'auto'
            : 'smooth'
        window.scrollTo({ top: 0, behavior })
    }

    function scrollToExplore(event) {
        event.preventDefault()
        setIsMenuOpen(false)
        navigate('/#explore')

        const exploreSection = document.getElementById('explore')
        if (exploreSection) {
            const headerHeight = document.querySelector('.site-header')?.offsetHeight ?? 0
            const top = exploreSection.getBoundingClientRect().top + window.scrollY - headerHeight - 24
            const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
                ? 'auto'
                : 'smooth'
            window.scrollTo({ top, behavior })
        }
    }

    function handleKeyDown(event) {
        if (event.key === 'Escape' && isMenuOpen) {
            setIsMenuOpen(false)
            menuButton.current?.focus()
        }
    }

    function closeMenu() {
        setIsMenuOpen(false)
    }

    return (
        <header className="site-header" onKeyDown={handleKeyDown}>
            <div className="nav-frame">
                <div aria-hidden="true" className="nav-glass" />
                <div className="nav-content">
                    <Link
                        className="nav-brand"
                        to="/#top"
                        onClick={scrollToTop}
                        aria-label="CitySense home"
                    >
                        <img
                            className="cs-logo-image cs-logo-image--navbar"
                            src={citySenseLogo}
                            alt="CitySense"
                        />
                    </Link>

                    <button
                        ref={menuButton}
                        className="nav-menu-toggle"
                        type="button"
                        aria-expanded={isMenuOpen}
                        aria-controls="primary-navigation"
                        onClick={() => setIsMenuOpen(open => !open)}
                    >
                        Menu
                        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none">
                            <path
                                d={isMenuOpen ? 'M3 3l10 10M13 3 3 13' : 'M2 5h12M2 11h12'}
                                stroke="currentColor"
                                strokeWidth="1.3"
                            />
                        </svg>
                    </button>

                    <nav
                        id="primary-navigation"
                        aria-label="Main navigation"
                        className={`main-navigation${isMenuOpen ? ' is-open' : ''}`}
                    >
                        <ul className="nav-links">
                            <li>
                                <Link
                                    className={`nav-link nav-link-explore${isExploreActive ? ' is-current' : ''}`}
                                    to="/#explore"
                                    aria-current={isExploreActive ? 'location' : undefined}
                                    onClick={scrollToExplore}
                                >
                                    Explore
                                    <Arrow />
                                </Link>
                            </li>
                            <li>
                                <NavLink
                                    className={({ isActive }) => `nav-link${isActive ? ' is-current' : ''}`}
                                    to="/about"
                                    onClick={closeMenu}
                                >
                                    About
                                </NavLink>
                            </li>
                            <li>
                                <NavLink
                                    className={({ isActive }) => `nav-link${isActive ? ' is-current' : ''}`}
                                    to="/how-it-works"
                                    onClick={closeMenu}
                                >
                                    How it works
                                </NavLink>
                            </li>
                            <li className="nav-coming-soon" aria-label="Insights, coming soon">
                                <span>Insights</span>
                                <span className="nav-coming-soon-label">Coming soon</span>
                            </li>
                        </ul>
                    </nav>
                </div>
            </div>
        </header>
    )
}

export default Navbar
