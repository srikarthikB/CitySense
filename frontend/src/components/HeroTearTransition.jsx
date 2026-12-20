import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import Hero from './Hero'
import heroImage from '../assets/citysense-hero.png'
import { buildTearGeometry } from '../utils/tearGeometry'

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const HERO_IMAGE_SRC = heroImage

function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value))
}

/**
 * Shared scroll-runway distance (in px) so render height, scroll progress,
 * and "#explore" anchor jumps stay strictly in sync.
 */
function getTearDistance(stageHeight) {
    return Math.max(360, Math.min(780, Math.round((stageHeight || 800) * 0.85)))
}

function getExploreScrollTarget(container, underlay, tearDistance) {
    const exploreSection = document.getElementById('explore')
    const scrollTop = getDocumentScrollTop()
    const shellTop = Math.max(0, container.getBoundingClientRect().top + scrollTop)

    if (!exploreSection || !underlay) return Math.ceil(shellTop + tearDistance)

    // The Explore section is inside a sticky stage and begins below the
    // underlay's top padding. Add that real rendered offset to the end of the
    // transition runway, then leave room for the sticky navbar.
    const sectionOffset = Math.max(
        0,
        exploreSection.getBoundingClientRect().top - underlay.getBoundingClientRect().top
    )
    const navbarBottom = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0
    const sectionOffsetBelowNavbar = Math.max(0, sectionOffset - navbarBottom)

    return Math.ceil(shellTop + tearDistance + sectionOffsetBelowNavbar)
}

/**
 * Smooth monotonic ease curve tuned to feel like heavy archival stock catching
 * briefly along the fracture before pulling steadily apart. Because it is
 * strictly monotonic on [0, 1], scrolling back up reverses seamlessly.
 */
function easeTearSeparation(t) {
    const x = clamp(t, 0, 1)
    return x < 0.5
        ? 2.0 * x * x
        : 1 - Math.pow(-2 * x + 2, 2.2) / 2
}

/**
 * Reads the genuine document scroll position cross-browser.
 */
function getDocumentScrollTop() {
    if (typeof window === 'undefined') return 0
    return (
        window.scrollY ||
        window.pageYOffset ||
        document.documentElement.scrollTop ||
        document.body.scrollTop ||
        0
    )
}

/**
 * Renders the exact Hero artwork identically inside the intact seal layer and
 * both torn halves. Uses full-bleed cover on landscape viewports and uncropped
 * matte-framed contain on narrow portrait viewports so "CITYSENSE" never clips.
 */
function TearHeroArtwork({ isPrimary = false, useContainFraming = false }) {
    if (useContainFraming) {
        return (
            <div className="hero-tear-contain-wrap">
                <img
                    src={HERO_IMAGE_SRC}
                    alt=""
                    aria-hidden="true"
                    className="hero-backdrop-image"
                    referrerPolicy="no-referrer"
                    decoding="async"
                />
                <div className="hero-backdrop-scrim" aria-hidden="true" />
                <img
                    src={HERO_IMAGE_SRC}
                    alt={
                        isPrimary
                            ? 'CitySense NYC featuring a daytime Manhattan skyline inside bold cutout lettering over an archival aerial map of New York City'
                            : ''
                    }
                    aria-hidden={isPrimary ? undefined : true}
                    className="hero-tear-contain-image"
                    referrerPolicy="no-referrer"
                    fetchPriority={isPrimary ? 'high' : undefined}
                    decoding="async"
                />
                <div className="hero-top-scrim" aria-hidden="true" />
            </div>
        )
    }

    return (
        <>
            <img
                src={HERO_IMAGE_SRC}
                alt={
                    isPrimary
                        ? 'CitySense NYC featuring a daytime Manhattan skyline inside bold cutout lettering over an archival aerial map of New York City'
                        : ''
                }
                aria-hidden={isPrimary ? undefined : true}
                className="hero-tear-image"
                referrerPolicy="no-referrer"
                fetchPriority={isPrimary ? 'high' : undefined}
                decoding="async"
            />
            <div className="hero-top-scrim" aria-hidden="true" />
        </>
    )
}

/**
 * Scroll-driven irregular vertical tear transition between the Hero artwork
 * and the actual interactive Explore NYC map underneath.
 *
 * Key guarantees:
 * 1. At scrollTop = 0 (progress = 0), `.hero-tear-seal` sits ON TOP of both
 *    halves at opacity 1 while all torn edge fibers, shadows, and crack lines
 *    are at opacity 0 and transform is translate3d(0,0,0). Zero pre-tear.
 * 2. While progress < 0.96, `.hero-tear-scroll-shield` blocks the hidden
 *    Leaflet map underneath from hijacking mouse-wheel / touch-scroll events,
 *    so normal wheel, touchpad, touch, keyboard, and scrollbar scrolling all
 *    drive window.scrollY natively.
 * 3. Every visual property is derived purely from current scroll progress
 *    clamped to [0, 1] with zero CSS transitions, so scrolling back up
 *    reverses the tear smoothly back to a 100% intact Hero image.
 * 4. Once progress >= 0.96, the shield and overlay release pointer events so
 *    the actual live Leaflet map is immediately interactive.
 */
function HeroTearTransition({ children }) {
    const containerRef = useRef(null)
    const stageRef = useRef(null)
    const exploreWrapRef = useRef(null)
    const leftHalfRef = useRef(null)
    const rightHalfRef = useRef(null)
    const leftEdgeRef = useRef(null)
    const rightEdgeRef = useRef(null)
    const leftShadowRef = useRef(null)
    const rightShadowRef = useRef(null)
    const seamGlowRef = useRef(null)
    const sealBackplateRef = useRef(null)
    const scrollShieldRef = useRef(null)
    const underlayDimRef = useRef(null)
    const actionRef = useRef(null)
    const progressRef = useRef(0)
    const hasSnappedToExploreRef = useRef(false)

    const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
    const [stageSize, setStageSize] = useState({ width: 1280, height: 800 })
    const [exploreHeight, setExploreHeight] = useState(800)
    const [isFullyRevealed, setIsFullyRevealed] = useState(false)
    const [isActionVisible, setIsActionVisible] = useState(true)

    const uid = useId().replace(/:/g, '')
    const leftShadowFilterId = `tear-shadow-l-${uid}`
    const rightShadowFilterId = `tear-shadow-r-${uid}`

    const useContainFraming =
        stageSize.width < 760 || stageSize.width / Math.max(1, stageSize.height) < 1.18

    const geometry = useMemo(
        () => buildTearGeometry(stageSize.width, stageSize.height),
        [stageSize.width, stageSize.height]
    )

    // Respect user reduced-motion preference strictly.
    useEffect(() => {
        if (typeof window === 'undefined') return undefined

        const reducedMql = window.matchMedia(REDUCED_MOTION_QUERY)
        const syncMotion = () => {
            setPrefersReducedMotion(reducedMql.matches)
        }

        syncMotion()
        reducedMql.addEventListener('change', syncMotion)
        return () => reducedMql.removeEventListener('change', syncMotion)
    }, [])

    // Measure actual stage width / viewport height & Explore natural height.
    useEffect(() => {
        if (prefersReducedMotion || typeof window === 'undefined') return undefined

        const measure = () => {
            const stageEl = stageRef.current
            const exploreEl = exploreWrapRef.current
            const viewportH = Math.max(320, Math.round(window.innerHeight))

            if (stageEl) {
                const rect = stageEl.getBoundingClientRect()
                const w = Math.max(320, Math.round(rect.width))
                setStageSize((prev) =>
                    prev.width === w && prev.height === viewportH ? prev : { width: w, height: viewportH }
                )
            } else {
                const w = Math.max(320, Math.round(window.innerWidth))
                setStageSize((prev) =>
                    prev.width === w && prev.height === viewportH ? prev : { width: w, height: viewportH }
                )
            }

            if (exploreEl) {
                const h = Math.ceil(exploreEl.offsetHeight)
                setExploreHeight((prev) => (prev === h ? prev : h))
            }
        }

        measure()

        let observer
        if (typeof ResizeObserver !== 'undefined') {
            observer = new ResizeObserver(measure)
            if (stageRef.current) observer.observe(stageRef.current)
            if (exploreWrapRef.current) observer.observe(exploreWrapRef.current)
        }

        window.addEventListener('resize', measure, { passive: true })
        return () => {
            if (observer) observer.disconnect()
            window.removeEventListener('resize', measure)
        }
    }, [prefersReducedMotion])

    // Pure function of scroll progress p in [0, 1]. Zero timers, zero CSS lag.
    const applyProgress = useCallback((rawProgress) => {
        const p = clamp(rawProgress, 0, 1)
        progressRef.current = p

        const leftEl = leftHalfRef.current
        const rightEl = rightHalfRef.current
        const leftEdgeEl = leftEdgeRef.current
        const rightEdgeEl = rightEdgeRef.current
        const leftShadowEl = leftShadowRef.current
        const rightShadowEl = rightShadowRef.current
        const seamEl = seamGlowRef.current
        const sealEl = sealBackplateRef.current
        const shieldEl = scrollShieldRef.current
        const dimEl = underlayDimRef.current
        const actionEl = actionRef.current

        // Phase 1 (0 -> 0.14): Organic vertical crack forms and begins parting.
        // Phase 2 (0.04 -> 1.0): Both jagged halves sweep outward with gentle peel tilt.
        const tension = clamp(p / 0.14, 0, 1)
        const separateInput = clamp((p - 0.04) / 0.96, 0, 1)
        const eased = easeTearSeparation(separateInput)

        // Exact zero offset at p = 0; clears past outer viewport edges at p = 1.
        const maxShift = 64
        const shiftPercent = p <= 0 ? 0 : eased * maxShift + tension * 0.85 * (1 - eased)
        const rotateDeg = p <= 0 ? 0 : eased * 1.8
        const scale = p <= 0 ? 1 : 1 + eased * 0.032

        if (leftEl) {
            leftEl.style.transform = `translate3d(${(-shiftPercent).toFixed(3)}%, 0, 0) rotate(${(-rotateDeg).toFixed(3)}deg) scale(${scale.toFixed(4)})`
            leftEl.style.opacity = p >= 0.995 ? '0' : '1'
        }

        if (rightEl) {
            rightEl.style.transform = `translate3d(${shiftPercent.toFixed(3)}%, 0, 0) rotate(${rotateDeg.toFixed(3)}deg) scale(${scale.toFixed(4)})`
            rightEl.style.opacity = p >= 0.995 ? '0' : '1'
        }

        // Torn deckled paper edges and cast shadows are COMPLETELY hidden at p = 0
        // and fade smoothly into view only as the fracture opens.
        const edgeOpacity = clamp((p - 0.015) / 0.09, 0, 1)
        if (leftEdgeEl) leftEdgeEl.style.opacity = edgeOpacity.toFixed(3)
        if (rightEdgeEl) rightEdgeEl.style.opacity = edgeOpacity.toFixed(3)

        const shadowOpacity = clamp((p - 0.025) / 0.11, 0, 1)
        if (leftShadowEl) leftShadowEl.style.opacity = shadowOpacity.toFixed(3)
        if (rightShadowEl) rightShadowEl.style.opacity = shadowOpacity.toFixed(3)

        // Seamless intact Hero seal sits ON TOP of both torn halves so progress = 0
        // (initial load AND scrolled back up to top) is guaranteed 100% uninterrupted.
        if (sealEl) {
            const sealOpacity = p <= 0.005 ? 1 : clamp(1 - (p - 0.005) / 0.045, 0, 1)
            sealEl.style.opacity = sealOpacity.toFixed(3)
            sealEl.style.visibility = sealOpacity <= 0.002 ? 'hidden' : 'visible'
        }

        // Subtle fracture crease highlight & shadow during initial crack opening.
        if (seamEl) {
            const crackIn = clamp((p - 0.01) / 0.045, 0, 1)
            const crackOut = clamp(1 - (p - 0.09) / 0.18, 0, 1)
            seamEl.style.opacity = (crackIn * crackOut * 0.9).toFixed(3)
        }

        // Soft ambient shade on the real map inside the gap that clears as it opens.
        if (dimEl) {
            const dimOpacity = (1 - eased) * 0.36
            dimEl.style.opacity = dimOpacity.toFixed(3)
        }

        // Transparent scroll shield intercepts wheel/touch events ONLY while the
        // tear is closed or mid-transition so Leaflet cannot hijack scrolling.
        // Once p >= 0.96, it turns completely off for full native map interaction.
        if (shieldEl) {
            shieldEl.style.pointerEvents = p >= 0.96 ? 'none' : 'auto'
        }

        // Fade out the quiet bottom link as soon as scrolling begins.
        if (actionEl) {
            const actionOpacity = clamp(1 - p / 0.12, 0, 1)
            actionEl.style.opacity = actionOpacity.toFixed(3)
            actionEl.style.pointerEvents = actionOpacity > 0.2 ? 'auto' : 'none'
        }

        const revealedNow = p >= 0.96
        setIsFullyRevealed((prev) => (prev === revealedNow ? prev : revealedNow))

        const actionVisibleNow = p < 0.12
        setIsActionVisible((prev) => (prev === actionVisibleNow ? prev : actionVisibleNow))
    }, [])

    // Genuine document scroll listener synchronized via requestAnimationFrame.
    // Handles mouse wheel, touchpad, touch, keyboard, and scrollbar dragging identically.
    useEffect(() => {
        if (prefersReducedMotion || typeof window === 'undefined') return undefined

        let rafId = 0

        const measureAndApply = () => {
            rafId = 0
            const container = containerRef.current
            if (!container) return

            const scrollTop = getDocumentScrollTop()
            const tearDistance = getTearDistance(window.innerHeight)

            // Guarantee exact progress = 0 when sitting at the top of the page,
            // even if sticky header height varies by 1-4px across browsers/fonts.
            if (scrollTop <= 2) {
                applyProgress(0)
                return
            }

            const startTop = Math.max(0, container.getBoundingClientRect().top + scrollTop)
            const rawScrolled = scrollTop - startTop
            const progress = rawScrolled / tearDistance

            if (progress < 0.82) {
                hasSnappedToExploreRef.current = false
            } else if (!hasSnappedToExploreRef.current && progress < 1) {
                hasSnappedToExploreRef.current = true
                window.scrollTo({
                    top: getExploreScrollTarget(container, exploreWrapRef.current, tearDistance),
                    behavior: 'smooth'
                })
            }

            applyProgress(progress)
        }

        const onScroll = () => {
            if (!rafId) {
                rafId = window.requestAnimationFrame(measureAndApply)
            }
        }

        // Ensure first paint is cleanly locked at current document scroll position.
        measureAndApply()
        window.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('resize', onScroll, { passive: true })

        return () => {
            window.removeEventListener('scroll', onScroll)
            window.removeEventListener('resize', onScroll)
            if (rafId) window.cancelAnimationFrame(rafId)
        }
    }, [prefersReducedMotion, applyProgress])

    // Clicking "#explore" in the untouched Navbar or Hero link smoothly scrolls
    // straight to the completed tear position (progress = 1).
    const scrollToExplore = useCallback(
        (event) => {
            if (event) event.preventDefault()

            if (prefersReducedMotion) {
                const target = document.getElementById('explore')
                if (target) {
                    target.scrollIntoView({ behavior: 'auto', block: 'start' })
                }
                return
            }

            const container = containerRef.current
            if (!container) return
            const tearDistance = getTearDistance(window.innerHeight)
            const targetTop = getExploreScrollTarget(container, exploreWrapRef.current, tearDistance)
            window.scrollTo({ top: targetTop, behavior: 'smooth' })
        },
        [prefersReducedMotion]
    )

    useEffect(() => {
        if (prefersReducedMotion) return undefined

        const handleGlobalAnchorClick = (event) => {
            const anchor = event.target.closest?.('a[href="#explore"], a[href="/#explore"]')
            if (!anchor) return
            scrollToExplore(event)
        }

        document.addEventListener('click', handleGlobalAnchorClick)
        return () => document.removeEventListener('click', handleGlobalAnchorClick)
    }, [prefersReducedMotion, scrollToExplore])

    // Direct hash navigation to "/#explore" lands with the tear fully parted.
    useEffect(() => {
        if (prefersReducedMotion || window.location.hash !== '#explore') return
        const container = containerRef.current
        if (!container) return
        const tearDistance = getTearDistance(window.innerHeight)
        window.scrollTo({
            top: getExploreScrollTarget(container, exploreWrapRef.current, tearDistance),
            behavior: 'auto'
        })
        applyProgress(1)
    }, [prefersReducedMotion, applyProgress])

    // Strict prefers-reduced-motion fallback: static stacked layout, zero motion.
    if (prefersReducedMotion) {
        return (
            <div className="hero-tear-fallback">
                <Hero
                    showExploreAction={true}
                    onExploreClick={scrollToExplore}
                    className="hero-section--standalone"
                />
                <div className="explore-underlay-flow">
                    {children}
                </div>
            </div>
        )
    }

    const tearDistancePx = getTearDistance(stageSize.height)
    const stageBaseHeight = Math.max(stageSize.height, exploreHeight)
    const wrapperHeight = tearDistancePx + stageBaseHeight

    return (
        <div
            ref={containerRef}
            className="hero-tear-shell"
            style={{
                minHeight: `${wrapperHeight}px`,
                '--tear-stage-height': `${stageSize.height}px`
            }}
        >
            <div ref={stageRef} className="hero-tear-sticky-stage">
                {/* Real interactive ExploreSection + Leaflet map mounted underneath
                    at full final size from frame 0 (never clipped or duplicated). */}
                <div ref={exploreWrapRef} className="hero-tear-underlay">
                    {children}
                    <div
                        ref={underlayDimRef}
                        className="hero-tear-underlay-dim"
                        aria-hidden="true"
                    />
                </div>

                {/* Scroll-driven split Hero curtain overlay. */}
                <div
                    className={`hero-tear-overlay${isFullyRevealed ? ' is-revealed' : ''}`}
                    aria-hidden={isFullyRevealed}
                >
                    <h1 id="hero-title" className="sr-only">
                        CitySense: Analyze, Predict, and Prevent Crime Across New York City
                    </h1>

                    {/* Shared SVG shadow filters */}
                    <svg
                        className="hero-tear-defs"
                        width={geometry.width}
                        height={geometry.height}
                        viewBox={`0 0 ${geometry.width} ${geometry.height}`}
                        aria-hidden="true"
                    >
                        <defs>
                            <filter id={leftShadowFilterId} x="-12%" y="-4%" width="132%" height="108%">
                                <feDropShadow dx="12" dy="0" stdDeviation="12" floodColor="#090805" floodOpacity="0.68" />
                            </filter>
                            <filter id={rightShadowFilterId} x="-20%" y="-4%" width="132%" height="108%">
                                <feDropShadow dx="-12" dy="0" stdDeviation="12" floodColor="#090805" floodOpacity="0.68" />
                            </filter>
                        </defs>
                    </svg>

                    {/* LEFT JAGGED HALF (z-index 2) */}
                    <div
                        ref={leftHalfRef}
                        className="hero-tear-half hero-tear-half--left"
                        style={{ transform: 'translate3d(0%, 0, 0) rotate(0deg) scale(1)', opacity: 1 }}
                    >
                        <svg
                            ref={leftShadowRef}
                            className="hero-tear-shadow-layer"
                            viewBox={`0 0 ${geometry.width} ${geometry.height}`}
                            preserveAspectRatio="none"
                            style={{ opacity: 0 }}
                            aria-hidden="true"
                        >
                            <path
                                d={geometry.leftClipPath}
                                fill="#0f0d09"
                                filter={`url(#${leftShadowFilterId})`}
                            />
                        </svg>

                        <div
                            className="hero-tear-clipped-media"
                            style={{
                                clipPath: geometry.leftClipPolygon,
                                WebkitClipPath: geometry.leftClipPolygon
                            }}
                        >
                            <TearHeroArtwork
                                isPrimary={true}
                                useContainFraming={useContainFraming}
                            />
                        </div>

                        <svg
                            ref={leftEdgeRef}
                            className="hero-tear-edge-layer"
                            viewBox={`0 0 ${geometry.width} ${geometry.height}`}
                            preserveAspectRatio="none"
                            style={{ opacity: 0 }}
                            aria-hidden="true"
                        >
                            <path
                                d={geometry.leftFiberPath}
                                className="hero-tear-fiber-fill"
                            />
                            <path
                                d={geometry.leftDeckleLine}
                                className="hero-tear-deckle-stroke"
                            />
                        </svg>
                    </div>

                    {/* RIGHT JAGGED HALF (z-index 2) */}
                    <div
                        ref={rightHalfRef}
                        className="hero-tear-half hero-tear-half--right"
                        style={{ transform: 'translate3d(0%, 0, 0) rotate(0deg) scale(1)', opacity: 1 }}
                    >
                        <svg
                            ref={rightShadowRef}
                            className="hero-tear-shadow-layer"
                            viewBox={`0 0 ${geometry.width} ${geometry.height}`}
                            preserveAspectRatio="none"
                            style={{ opacity: 0 }}
                            aria-hidden="true"
                        >
                            <path
                                d={geometry.rightClipPath}
                                fill="#0f0d09"
                                filter={`url(#${rightShadowFilterId})`}
                            />
                        </svg>

                        <div
                            className="hero-tear-clipped-media"
                            style={{
                                clipPath: geometry.rightClipPolygon,
                                WebkitClipPath: geometry.rightClipPolygon
                            }}
                        >
                            <TearHeroArtwork
                                isPrimary={false}
                                useContainFraming={useContainFraming}
                            />
                        </div>

                        <svg
                            ref={rightEdgeRef}
                            className="hero-tear-edge-layer"
                            viewBox={`0 0 ${geometry.width} ${geometry.height}`}
                            preserveAspectRatio="none"
                            style={{ opacity: 0 }}
                            aria-hidden="true"
                        >
                            <path
                                d={geometry.rightFiberPath}
                                className="hero-tear-fiber-fill"
                            />
                            <path
                                d={geometry.rightDeckleLine}
                                className="hero-tear-deckle-stroke"
                            />
                        </svg>
                    </div>

                    {/* Organic vertical fracture crack hint at initial separation (z-index 3) */}
                    <svg
                        ref={seamGlowRef}
                        className="hero-tear-seam-crack"
                        viewBox={`0 0 ${geometry.width} ${geometry.height}`}
                        preserveAspectRatio="none"
                        style={{ opacity: 0 }}
                        aria-hidden="true"
                    >
                        <path
                            d={geometry.seamLine}
                            fill="none"
                            stroke="rgba(12, 10, 7, 0.8)"
                            strokeWidth="4"
                            strokeLinejoin="round"
                        />
                        <path
                            d={geometry.seamLine}
                            fill="none"
                            stroke="rgba(224, 209, 173, 0.72)"
                            strokeWidth="1.35"
                            strokeLinejoin="round"
                        />
                    </svg>

                    {/* Seamless un-split Hero artwork ON TOP of both halves (z-index 5)
                        so progress = 0 is ALWAYS one complete, uninterrupted image. */}
                    <div
                        ref={sealBackplateRef}
                        className="hero-tear-seal"
                        style={{ opacity: 1, visibility: 'visible' }}
                        aria-hidden="true"
                    >
                        <TearHeroArtwork
                            isPrimary={false}
                            useContainFraming={useContainFraming}
                        />
                    </div>

                    {/* Invisible scroll-passthrough shield (z-index 6): stops the hidden
                        Leaflet map underneath from hijacking mouse-wheel / touch events
                        while progress < 0.96, then releases completely for map interaction. */}
                    <div
                        ref={scrollShieldRef}
                        className="hero-tear-scroll-shield"
                        style={{ pointerEvents: 'auto' }}
                        aria-hidden="true"
                    />

                    {/* Restrained bottom-center action link while resting on Hero (z-index 10) */}
                    <div
                        ref={actionRef}
                        className="hero-bottom-action"
                        style={{ opacity: 1, pointerEvents: 'auto' }}
                        aria-hidden={!isActionVisible}
                    >
                        <a
                            className="hero-explore-link"
                            href="#explore"
                            tabIndex={isActionVisible ? 0 : -1}
                            onClick={scrollToExplore}
                        >
                            <span>Explore NYC map</span>
                            <span className="hero-explore-rule" aria-hidden="true" />
                        </a>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default HeroTearTransition
