import { useEffect, useState } from 'react'

const CHAPTERS = [
    { id: 'about', index: '01', label: 'About' },
    { id: 'how-it-works', index: '02', label: 'How It Works' },
    { id: 'developer', index: '03', label: 'Developer' },
]

function AboutSectionNav() {
    const [activeId, setActiveId] = useState('about')
    const [progress, setProgress] = useState(0)

    useEffect(() => {
        if (typeof window === 'undefined') return undefined

        const sections = CHAPTERS
            .map((chapter) => document.getElementById(chapter.id))
            .filter(Boolean)

        let observer
        if (sections.length && typeof IntersectionObserver !== 'undefined') {
            observer = new IntersectionObserver(
                (entries) => {
                    const visible = entries
                        .filter((entry) => entry.isIntersecting)
                        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)

                    if (visible[0]?.target?.id) {
                        setActiveId(visible[0].target.id)
                    }
                },
                {
                    rootMargin: '-25% 0px -50% 0px',
                    threshold: [0.1, 0.3, 0.6],
                }
            )
            sections.forEach((section) => observer.observe(section))
        }

        let rafId = 0
        const updateProgress = () => {
            rafId = 0
            const scrollTop = window.scrollY || window.pageYOffset || 0
            const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
            setProgress(Math.min(1, Math.max(0, scrollTop / maxScroll)))
        }

        const onScroll = () => {
            if (!rafId) rafId = window.requestAnimationFrame(updateProgress)
        }

        updateProgress()
        window.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('resize', onScroll, { passive: true })

        return () => {
            observer?.disconnect()
            window.removeEventListener('scroll', onScroll)
            window.removeEventListener('resize', onScroll)
            if (rafId) window.cancelAnimationFrame(rafId)
        }
    }, [])

    function handleNavigate(event, id) {
        event.preventDefault()
        const target = document.getElementById(id)
        if (!target) return

        setActiveId(id)
        const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'auto'
            : 'smooth'
        target.scrollIntoView({ behavior, block: 'start' })
        if (window.history?.replaceState) {
            window.history.replaceState(null, '', `#${id}`)
        }
    }

    return (
        <nav className="cs-about-rail" aria-label="Page sections">
            <div className="cs-about-rail-inner">
                <span className="cs-about-rail-title">CitySense Dossier</span>
                <ol className="cs-about-rail-list">
                    {CHAPTERS.map((chapter) => {
                        const isActive = activeId === chapter.id
                        return (
                            <li key={chapter.id}>
                                <a
                                    href={`#${chapter.id}`}
                                    className={`cs-about-rail-link${isActive ? ' is-active' : ''}`}
                                    aria-current={isActive ? 'location' : undefined}
                                    onClick={(event) => handleNavigate(event, chapter.id)}
                                >
                                    <span className="cs-about-rail-index tabular-nums">{chapter.index}</span>
                                    <span>{chapter.label}</span>
                                </a>
                            </li>
                        )
                    })}
                </ol>
            </div>
            <div
                className="cs-about-rail-progress"
                aria-hidden="true"
                style={{ transform: `scaleX(${progress.toFixed(4)})` }}
            />
        </nav>
    )
}

export default AboutSectionNav
