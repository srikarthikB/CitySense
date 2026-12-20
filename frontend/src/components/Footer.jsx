function Footer() {
    return (
        <footer className="site-footer">
            <div className="footer-top">
                <a className="site-brand" href="/#top" aria-label="CitySense home">
                    CitySense
                </a>
                <nav className="footer-navigation" aria-label="Footer navigation">
                    <a href="/#explore">Explore</a>
                    <a href="/#about">About</a>
                    <a href="/#how-it-works">How it works</a>
                </nav>
            </div>

            <div className="footer-information">
                <section id="about" aria-labelledby="about-title">
                    <h2 id="about-title">About</h2>
                    <p>Information about CitySense will be added here.</p>
                </section>
                <section id="how-it-works" aria-labelledby="how-it-works-title">
                    <h2 id="how-it-works-title">How it works</h2>
                    <p>Information will be added here.</p>
                </section>
            </div>
        </footer>
    )
}

export default Footer
