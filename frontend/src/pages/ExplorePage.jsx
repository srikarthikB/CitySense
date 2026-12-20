import Navbar from '../components/Navbar'
import HeroTearTransition from '../components/HeroTearTransition'
import ExploreSection from '../components/ExploreSection'
import Footer from '../components/Footer'

function ExplorePage() {
    return (
        <div className="site-shell" id="top">
            <Navbar />
            <main>
                <HeroTearTransition>
                    <ExploreSection />
                </HeroTearTransition>
            </main>
            <Footer />
        </div>
    )
}

export default ExplorePage
