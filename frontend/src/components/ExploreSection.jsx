import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import SearchBar from './SearchBar'
import InteractiveMap from './InteractiveMap'
import DailyOverviewCards from './DailyOverviewCards'
import { getBoroughAtPoint } from '../utils/boroughs'
import { BOROUGH_LIST, getBoroughColor, getBoroughDisplayName } from '../constants/boroughs'

function ExploreSection() {
    const [selectedLocation, setSelectedLocation] = useState(null)
    const [selectedBorough, setSelectedBorough] = useState(null)
    const [hoveredBorough, setHoveredBorough] = useState(null)
    const [mapView, setMapView] = useState('boroughs')
    const [selectionError, setSelectionError] = useState(null)
    const navigate = useNavigate()

    function handleLocationSelect(location) {
        const borough = getBoroughAtPoint(location.latitude, location.longitude)
        if (!borough) {
            setSelectionError('Please select a location within a supported NYC borough.')
            return false
        }

        setSelectionError(null)
        setHoveredBorough(null)
        setSelectedLocation(location)
        setSelectedBorough(borough)
        setMapView('detail')
        return true
    }

    function handleBoroughSelect(borough) {
        setSelectionError(null)
        setHoveredBorough(null)
        setSelectedBorough(borough)
        setMapView('detail')
    }

    function handleReturnToOverview() {
        setSelectionError(null)
        setHoveredBorough(null)
        setSelectedBorough(null)
        setMapView('boroughs')
    }

    function handleClearSelectedLocation() {
        setSelectedLocation(null)
        setSelectionError(null)
    }

    const selectedLocationBorough = selectedLocation
        ? getBoroughAtPoint(selectedLocation.latitude, selectedLocation.longitude)
        : null

    return (
        <section className="cs-explore-section" id="explore" aria-labelledby="explore-title">
            <div className="cs-explore-layout">
                <aside className="cs-explore-panel">
                    <header className="cs-explore-head">
                        <p className="cs-kicker">Explore</p>
                        <h2 id="explore-title" className="cs-title">Explore NYC</h2>
                        <p className="cs-intro">
                            Choose a borough or search an address to inspect street-level locations.
                        </p>
                    </header>

                    <SearchBar
                        placeholderText="Search NYC streets, landmarks, places..."
                        onLocationSelect={handleLocationSelect}
                        selectedLocation={selectedLocation}
                    />

                    {selectionError && <p className="cs-selection-error" role="alert">{selectionError}</p>}

                    {selectedLocation && (
                        <div className="cs-selected-location" aria-live="polite">
                            <div className="cs-selected-top">
                                <span className="cs-block-label">Selected location</span>
                                <button
                                    type="button"
                                    className="cs-inline-action cs-inline-action--subtle"
                                    onClick={handleClearSelectedLocation}
                                >
                                    Clear
                                </button>
                            </div>
                            <p className="cs-selected-name">{selectedLocation.name}</p>
                            <div className="cs-selected-meta">
                                {selectedLocationBorough && (
                                    <span className="cs-selected-borough">
                                        <span
                                            className="cs-swatch cs-swatch--sm"
                                            style={{ backgroundColor: getBoroughColor(selectedLocationBorough).fill }}
                                            aria-hidden="true"
                                        />
                                        <span>{getBoroughDisplayName(selectedLocationBorough)}</span>
                                    </span>
                                )}
                                <span aria-hidden="true" className="cs-meta-sep">·</span>
                                <span className="cs-coordinates tabular-nums">
                                    {selectedLocation.latitude.toFixed(5)}, {selectedLocation.longitude.toFixed(5)}
                                </span>
                            </div>
                            <button
                                type="button"
                                className="cs-predict-btn"
                                onClick={() => navigate('/predict', { state: { location: selectedLocation } })}
                            >
                                Proceed to prediction
                                <span aria-hidden="true">›</span>
                            </button>
                        </div>
                    )}

                    <DailyOverviewCards />
                    <fieldset className="cs-borough-selector cs-borough-selector--columns">
                        <div className="cs-borough-legend-row">
                            <legend className="cs-block-label">Select a borough</legend>
                            {mapView === 'detail' && (
                                <button type="button" className="cs-inline-action" onClick={handleReturnToOverview}>
                                    Reset view
                                </button>
                            )}
                        </div>
                        <div className="cs-borough-list">
                            {BOROUGH_LIST.map(borough => {
                                const isSelected = selectedBorough === borough && mapView === 'detail'
                                const isHovered = hoveredBorough === borough
                                return (
                                    <button
                                        key={borough}
                                        type="button"
                                        aria-pressed={isSelected}
                                        className={`cs-borough-row ${isSelected ? 'is-selected' : ''} ${isHovered ? 'is-hovered' : ''}`}
                                        onMouseEnter={() => setHoveredBorough(borough)}
                                        onMouseLeave={() => setHoveredBorough(null)}
                                        onFocus={() => setHoveredBorough(borough)}
                                        onBlur={() => setHoveredBorough(null)}
                                        onClick={() => handleBoroughSelect(borough)}
                                    >
                                        <span className="cs-borough-row-left">
                                            <span className="cs-swatch" style={{ backgroundColor: getBoroughColor(borough).fill }} aria-hidden="true" />
                                            <span className="cs-borough-row-name">{getBoroughDisplayName(borough)}</span>
                                        </span>
                                        {isSelected && <span className="cs-borough-state-text">Viewing</span>}
                                    </button>
                                )
                            })}
                        </div>
                    </fieldset>
                </aside>

                <div className="cs-map-column" aria-label="Interactive New York City map">
                    <InteractiveMap
                        mapView={mapView}
                        selectedBorough={selectedBorough}
                        selectedLocation={selectedLocation}
                        hoveredBorough={hoveredBorough}
                        onBoroughHover={setHoveredBorough}
                        onBoroughSelect={handleBoroughSelect}
                        onLocationSelect={handleLocationSelect}
                        onReturnToOverview={handleReturnToOverview}
                    />
                </div>
            </div>
        </section>
    )
}

export default ExploreSection
