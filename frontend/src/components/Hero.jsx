import heroImage from '../assets/citysense-hero.png'

const HERO_IMAGE_SRC = heroImage

/**
 * Renders the CitySense Hero artwork at full visual fidelity without altering
 * or covering its baked-in typography, skyline cutout, coordinates, or legend.
 *
 * When `showExploreAction` is true (default standalone mode, reduced motion,
 * or mobile layout), a quiet typographic anchor link sits in the open lower
 * center margin so visitors can jump straight to the interactive Explore map.
 */
function Hero({
    showExploreAction = true,
    onExploreClick,
    actionOpacity = 1,
    className = ''
}) {
    const heroClasses = ['hero-section', className].filter(Boolean).join(' ')

    return (
        <section className={heroClasses} aria-labelledby="hero-title">
            <h1 id="hero-title" className="sr-only">
                CitySense: Analyze, Predict, and Prevent Crime Across New York City
            </h1>

            <div className="hero-media-frame">
                {/* Ambient dark matte backdrop used only on tall/narrow portrait viewports
                    so the full CITYSENSE artwork stays completely uncropped without empty white bars. */}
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
                    alt="CitySense NYC featuring a daytime Manhattan skyline with One World Trade Center and the Brooklyn Bridge inside bold cutout lettering over an archival aerial map of New York City"
                    className="hero-primary-image"
                    referrerPolicy="no-referrer"
                    fetchPriority="high"
                    decoding="async"
                />

                {/* Subtle top edge vignette so the translucent approved navbar keeps
                    crisp contrast over the upper skyline without dimming the lettering. */}
                <div className="hero-top-scrim" aria-hidden="true" />
            </div>

            {showExploreAction && (
                <div
                    className="hero-bottom-action"
                    style={{
                        opacity: actionOpacity,
                        pointerEvents: actionOpacity > 0.2 ? 'auto' : 'none'
                    }}
                >
                    <a
                        className="hero-explore-link"
                        href="#explore"
                        onClick={onExploreClick}
                    >
                        <span>Explore NYC map</span>
                        <span className="hero-explore-rule" aria-hidden="true" />
                    </a>
                </div>
            )}
        </section>
    )
}

export default Hero
