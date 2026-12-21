import { useState } from 'react'
import { Link } from 'react-router-dom'
import { siteLinks } from '../../config/siteLinks'
import NycCartographyMap from './NycCartographyMap'

const WORKFLOW_STAGES = [
    {
        number: '01',
        title: 'Choose a location',
        summary:
            'Users can search for a location in New York City or select a location using the interactive map.',
        detail:
            'The selected location is represented using its geographic coordinates.',
        annotation: 'Geographic input · Latitude & longitude',
        accent: 'brass',
    },
    {
        number: '02',
        title: 'Select a date and time',
        summary:
            'Users choose the date and hour for which they want to understand the expected crime risk.',
        detail:
            'The interface supports predictions for a selected future date and time.',
        annotation: 'Temporal input · Date & hour',
        accent: 'brass',
    },
    {
        number: '03',
        title: 'R2-D2 analyses the data',
        summary:
            'The selected location and time information is sent to the CitySense prediction backend.',
        detail:
            'R2-D2 uses patterns learned from historical New York City crime data to generate a prediction.',
        annotation: 'Model inference · R2-D2',
        accent: 'sky',
    },
    {
        number: '04',
        title: 'Explore the prediction',
        summary:
            'The result is returned to the interface and presented to the user, helping them understand the expected crime risk for their selected location and time.',
        detail:
            'Risk tiers (Low, Medium, High) provide a clear, readable summary for the chosen place and hour.',
        annotation: 'Returned outlook · Risk level',
        accent: 'rust',
    },
]

const TECH_STACK = [
    {
        name: 'Python & Machine Learning',
        role: 'Prediction model',
        description:
            'Used to train R2-D2 on historical patterns with XGBoost, turning raw incident records into risk estimates.',
        link: siteLinks.xgboost,
        linkLabel: 'XGBoost docs',
    },
    {
        name: 'NYC Crime Datasets',
        role: '2020 to 2025',
        description:
            'Five years of publicly documented New York City crime records that ground the model in real historical context.',
        link: siteLinks.crimeDataset,
        linkLabel: 'NYC Open Data',
    },
    {
        name: 'FastAPI',
        role: 'Prediction backend',
        description:
            'Receives location coordinates, date, and hour requests from the interface and returns R2-D2 predictions.',
        link: null,
        linkLabel: null,
    },
    {
        name: 'React & Vite',
        role: 'Frontend interface',
        description:
            'Powers the interactive exploration workflow, borough selection, search bar, and prediction experience.',
        link: null,
        linkLabel: null,
    },
    {
        name: 'Leaflet',
        role: 'Interactive maps',
        description:
            'Renders the five-borough overview and street-level selection map used to pick coordinates across NYC.',
        link: siteLinks.leaflet,
        linkLabel: 'Leaflet docs',
    },
]

function StageConnector({ active }) {
    return (
        <span className={`cs-stage-connector${active ? ' is-active' : ''}`} aria-hidden="true">
            <svg viewBox="0 0 28 16" fill="none">
                <line x1="0" y1="8" x2="22" y2="8" stroke="currentColor" strokeWidth="1.2" />
                <path d="M18 3.5 23.5 8 18 12.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="square" />
            </svg>
        </span>
    )
}

function HowItWorksSection() {
    const [activeStage, setActiveStage] = useState(1)
    const selected = WORKFLOW_STAGES.find((stage) => Number(stage.number) === activeStage) || WORKFLOW_STAGES[0]

    return (
        <section
            id="how-it-works"
            className="cs-about-section cs-about-section--workflow"
            aria-labelledby="how-it-works-title"
        >
            <div className="cs-about-container">
                <header className="cs-section-header">
                    <p className="cs-about-kicker">Section 02 · Methodology</p>
                    <h2 id="how-it-works-title" className="cs-section-heading">
                        From location to prediction.
                    </h2>
                    <p className="cs-section-lead">
                        Every risk estimate follows a direct four-stage path from a place on the map to an interpretable outlook returned by R2-D2.
                    </p>
                </header>

                <div className="cs-workflow-journey" role="tablist" aria-label="Prediction workflow stages">
                    {WORKFLOW_STAGES.map((stage, index) => {
                        const stageNum = Number(stage.number)
                        const isActive = activeStage === stageNum
                        return (
                            <div key={stage.number} className="cs-workflow-step-wrap">
                                <button
                                    type="button"
                                    role="tab"
                                    id={`stage-tab-${stage.number}`}
                                    aria-selected={isActive}
                                    aria-controls={`stage-panel-${stage.number}`}
                                    className={`cs-workflow-step cs-workflow-step--${stage.accent}${isActive ? ' is-active' : ''}`}
                                    onClick={() => setActiveStage(stageNum)}
                                    onMouseEnter={() => setActiveStage(stageNum)}
                                >
                                    <div className="cs-workflow-step-top">
                                        <span className="cs-workflow-step-num tabular-nums">{stage.number}</span>
                                        <span className="cs-workflow-step-rule" aria-hidden="true" />
                                    </div>
                                    <span className="cs-workflow-step-title">{stage.title}</span>
                                    <span className="cs-workflow-step-meta">{stage.annotation}</span>
                                </button>
                                {index < WORKFLOW_STAGES.length - 1 && (
                                    <StageConnector active={activeStage > stageNum} />
                                )}
                            </div>
                        )
                    })}
                </div>

                <div className="cs-workflow-split">
                    <div
                        className="cs-workflow-detail"
                        role="tabpanel"
                        id={`stage-panel-${selected.number}`}
                        aria-labelledby={`stage-tab-${selected.number}`}
                    >
                        <ol className="cs-stage-ledger">
                            {WORKFLOW_STAGES.map((stage) => {
                                const stageNum = Number(stage.number)
                                const isActive = activeStage === stageNum
                                return (
                                    <li key={stage.number} className="cs-stage-ledger-item">
                                        <button
                                            type="button"
                                            className={`cs-stage-row cs-stage-row--${stage.accent}${isActive ? ' is-active' : ''}`}
                                            aria-pressed={isActive}
                                            onClick={() => setActiveStage(stageNum)}
                                        >
                                            <span className="cs-stage-row-num tabular-nums">{stage.number}.</span>
                                            <div className="cs-stage-row-body">
                                                <h3>{stage.title}</h3>
                                                <p>{stage.summary}</p>
                                                <p className="cs-stage-row-sub">{stage.detail}</p>
                                            </div>
                                        </button>
                                    </li>
                                )
                            })}
                        </ol>

                        <div className="cs-workflow-cta-row">
                            <Link className="cs-about-primary-link" to="/#explore">
                                <span>Open the interactive NYC map</span>
                                <span aria-hidden="true">→</span>
                            </Link>
                        </div>
                    </div>

                    <div className="cs-workflow-visual">
                        <NycCartographyMap
                            variant="workflow"
                            activeStage={activeStage}
                            caption={`Stage ${selected.number} · ${selected.annotation}. Reference coordinates illustrate how a selected NYC point moves through CitySense.`}
                        />
                    </div>
                </div>

                <div className="cs-tech-ledger" aria-labelledby="tech-heading">
                    <div className="cs-tech-header">
                        <p className="cs-about-kicker">Foundation</p>
                        <h3 id="tech-heading" className="cs-subsection-heading">
                            Technology behind CitySense
                        </h3>
                    </div>

                    <dl className="cs-tech-rows">
                        {TECH_STACK.map((item) => (
                            <div key={item.name} className="cs-tech-row">
                                <dt className="cs-tech-name">
                                    <span>{item.name}</span>
                                    <span className="cs-tech-role">{item.role}</span>
                                </dt>
                                <dd className="cs-tech-desc">
                                    <span>{item.description}</span>
                                    {item.link && (
                                        <a
                                            className="cs-tech-link"
                                            href={item.link}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            {item.linkLabel}
                                            <span aria-hidden="true">↗</span>
                                        </a>
                                    )}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </div>
        </section>
    )
}

export default HowItWorksSection
