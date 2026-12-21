import { Link } from 'react-router-dom'
import citySenseLogo from '../assets/citysense-logo-mark.png'
import { modelDisplayName, siteLinks } from '../config/siteLinks'

function ExternalLink({ href, children }) {
    return (
        <a href={href} target="_blank" rel="noreferrer">
            {children}
        </a>
    )
}

function SocialLink({ label, href, children }) {
    if (!href) {
        return <span className="cs-footer-social-unconfigured" title={`${label} profile URL not configured`}>{children}</span>
    }

    return <a href={href} target="_blank" rel="noreferrer" aria-label={label}>{children}</a>
}

function Footer() {
    return (
        <footer className="cs-site-footer">
            <div className="cs-footer-main">
                <section className="cs-footer-brand" aria-label="CitySense project">
                    <Link className="cs-footer-logo-link" to="/#top" aria-label="CitySense home">
                        <img className="cs-logo-image cs-logo-image--footer" src={citySenseLogo} alt="CitySense" />
                    </Link>
                    <p className="cs-footer-description">
                        Explore New York City locations and inspect location-based crime risk forecasts.
                    </p>
                    <p className="cs-footer-slogan">Stay curious. Stay aware.</p>
                </section>

                <nav className="cs-footer-column" aria-label="About CitySense">
                    <h2>About</h2>
                    <Link to="/about#developer">About Developer</Link>
                    <ExternalLink href={siteLinks.repository}>GitHub Repository</ExternalLink>
                </nav>

                <nav className="cs-footer-column" aria-label="Site navigation">
                    <h2>Navigation</h2>
                    <Link to="/#top">Home</Link>
                    <Link to="/#explore">Explore</Link>
                    <Link to="/about#about">About</Link>
                    <Link to="/about#how-it-works">How It Works</Link>
                </nav>

                <nav className="cs-footer-column" aria-label="Project resources">
                    <h2>Resources</h2>
                    <ExternalLink href={siteLinks.crimeDataset}>NYC Crime Dataset</ExternalLink>
                    <span className="cs-footer-resource-note">{modelDisplayName} · XGBoost</span>
                    <ExternalLink href={siteLinks.leaflet}>Leaflet</ExternalLink>
                    <ExternalLink href={siteLinks.openStreetMap}>OpenStreetMap</ExternalLink>
                    <ExternalLink href={siteLinks.photon}>Photon geocoding</ExternalLink>
                    <ExternalLink href={siteLinks.xgboost}>XGBoost documentation</ExternalLink>
                </nav>

                <nav className="cs-footer-column" aria-label="Support">
                    <h2>Support</h2>
                    <Link to="/help">Help Center</Link>
                    <Link to="/contact">Contact Us</Link>
                    <Link to="/feedback">Send Feedback</Link>
                </nav>
            </div>

            <div className="cs-footer-bottom">
                <div className="cs-footer-legal">
                    <span>© {new Date().getFullYear()} CitySense</span>
                    <span className="cs-footer-legal-note">Privacy and terms pages are not published yet.</span>
                </div>
                <div className="cs-footer-socials" aria-label="Social links">
                    <SocialLink label="Instagram" href={siteLinks.instagram}>
                        <svg aria-hidden="true" viewBox="0 0 20 20"><rect x="3" y="3" width="14" height="14" rx="4" /><circle cx="10" cy="10" r="3.2" /><circle className="cs-social-dot" cx="14.7" cy="5.5" r="0.8" /></svg>
                    </SocialLink>
                    <SocialLink label="LinkedIn" href={siteLinks.linkedin}>
                        <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M4 7.5v8M4 4.7v.1M8.1 15.5v-8h3.1v1.2c.6-.9 1.5-1.4 2.7-1.4 2 0 3.1 1.3 3.1 3.6v4.6h-3.1v-4.1c0-1.1-.4-1.7-1.4-1.7s-1.5.7-1.5 1.8v4H8.1Z" /></svg>
                    </SocialLink>
                    <SocialLink label="GitHub" href={siteLinks.githubProfile}>
                        <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M10 2.8a7.2 7.2 0 0 0-2.3 14c.4.1.5-.2.5-.4v-1.4c-2 .4-2.4-.8-2.4-.8-.3-.8-.8-1-0.8-1-.7-.5.1-.5.1-.5.7 0 1.1.8 1.1.8.7 1.1 1.7.8 2.1.6.1-.5.3-.8.5-1-1.6-.2-3.3-.8-3.3-3.6 0-.8.3-1.4.8-1.9-.1-.2-.4-1 .1-2 0 0 .6-.2 2 0a7 7 0 0 1 3.7 0c1.4-.2 2 0 2 0 .5 1 .2 1.8.1 2 .5.5.8 1.1.8 1.9 0 2.8-1.7 3.4-3.3 3.6.3.2.5.6.5 1.2v1.8c0 .2.1.5.5.4A7.2 7.2 0 0 0 10 2.8Z" /></svg>
                    </SocialLink>
                </div>
            </div>
        </footer>
    )
}

export default Footer
