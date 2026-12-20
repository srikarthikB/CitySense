function DailyOverviewCards({ viewState = 'unavailable', onRetry }) {
    function renderCardBody(title, unavailableCopy) {
        if (viewState === 'loading') {
            return (
                <div className="cs-skeleton-stack" aria-busy="true" aria-label={`Loading ${title}`}>
                    <div className="cs-skeleton cs-skeleton-value" />
                    <div className="cs-skeleton cs-skeleton-line" />
                </div>
            )
        }

        if (viewState === 'error') {
            return (
                <div className="cs-card-body" role="alert">
                    <p className="cs-card-error-text">Daily forecast data could not be loaded.</p>
                    {onRetry && <button type="button" className="cs-inline-action" onClick={onRetry}>Try again</button>}
                </div>
            )
        }

        return (
            <div className="cs-card-body">
                <p className="cs-card-value cs-card-value--muted">Unavailable</p>
                <p className="cs-card-sub">{unavailableCopy}</p>
            </div>
        )
    }

    return (
        <div className="cs-overview-block" aria-label="Daily prediction overview">
            <div className="cs-overview-header">
                <span className="cs-block-label">Daily forecast outlook</span>
                <span className="cs-block-meta">24-hour model · Not live counts</span>
            </div>

            <div className="cs-overview-grid">
                <section className="cs-overview-card" aria-labelledby="overview-citywide-title">
                    <div className="cs-card-head">
                        <h3 id="overview-citywide-title" className="cs-card-title">
                            NYC expected crime risk today
                        </h3>
                    </div>
                    {renderCardBody('citywide outlook', 'Daily citywide risk data is not connected yet.')}
                </section>

                <section className="cs-overview-card" aria-labelledby="overview-borough-title">
                    <div className="cs-card-head">
                        <h3 id="overview-borough-title" className="cs-card-title">
                            Highest expected risk borough
                        </h3>
                    </div>
                    {renderCardBody('borough comparison', 'Borough comparison data is not connected yet.')}
                </section>
            </div>
        </div>
    )
}

export default DailyOverviewCards
