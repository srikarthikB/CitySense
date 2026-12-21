import {
    MapContainer,
    TileLayer,
    GeoJSON,
    Marker,
    useMap,
    useMapEvents
} from 'react-leaflet'
import L from 'leaflet'
import { useEffect, useMemo, useRef, useState } from 'react'
import boroughData from '../data/nyc-boroughs.json'
import { getBoroughAtPoint } from '../utils/boroughs'
import { getBoroughColor, getBoroughDisplayName } from '../constants/boroughs'
import { reverseGeocode } from '../services/geocodingService'
import 'leaflet/dist/leaflet.css'

const CITY_BOUNDS = L.geoJSON(boroughData).getBounds()
const OVERVIEW_CENTER = CITY_BOUNDS.getCenter()
const MAP_BOUNDS = CITY_BOUNDS.pad(0.08)

function MapController({ selectedBounds, selectedLocation, mapView }) {
    const map = useMap()
    const previousLocationRef = useRef(selectedLocation)

    useEffect(() => {
        const locationChanged = previousLocationRef.current !== selectedLocation
        previousLocationRef.current = selectedLocation

        // Cancel any in-flight map movement before starting the single
        // transition associated with the latest view/selection state.
        map.stop()

        if (mapView === 'boroughs') {
            // Derive the overview zoom from the real map viewport and borough
            // GeoJSON so every borough remains visible at every screen size.
            const overviewMinZoom = map.getBoundsZoom(
                CITY_BOUNDS,
                false,
                L.point(8, 8)
            )
            map.setMinZoom(overviewMinZoom)
            map.flyToBounds(CITY_BOUNDS, {
                padding: [8, 8],
                maxZoom: overviewMinZoom,
                duration: 1.15,
                easeLinearity: 0.2
            })
        } else if (locationChanged && selectedLocation) {
            map.flyTo(
                [selectedLocation.latitude, selectedLocation.longitude],
                Math.max(map.getZoom(), 16),
                { duration: 1.05, easeLinearity: 0.2 }
            )
        } else if (selectedBounds) {
            map.flyToBounds(selectedBounds, {
                padding: [8, 8],
                duration: 1.05,
                easeLinearity: 0.2
            })
        }
    }, [mapView, selectedBounds, selectedLocation, map])

    return null
}

function LocationSelector({
    onLocationSelect,
    onValidationError,
    mapView,
    selectedBorough,
    selectedLocation
}) {
    const latestRequestId = useRef(0)

    useEffect(() => {
        latestRequestId.current += 1
    }, [mapView, selectedBorough, selectedLocation])

    useMapEvents({
        click: async (e) => {
            if (mapView === 'detail') {
                const requestId = ++latestRequestId.current
                const { lat, lng } = e.latlng
                if (
                    lat < 40.49 ||
                    lat > 40.91 ||
                    lng < -74.26 ||
                    lng > -73.71
                ) {
                    onValidationError('Please select a location within New York City.')
                    return
                }

                const clickedBorough = getBoroughAtPoint(lat, lng)
                if (!clickedBorough || clickedBorough !== selectedBorough) {
                    onValidationError(`Please select a location within the ${selectedBorough}.`)
                    return
                }

                onValidationError(null)
                const location = await reverseGeocode(lat, lng)
                if (requestId !== latestRequestId.current) return
                // Keep the click coordinates for prediction even when the
                // returned label describes a nearby landmark.
                onLocationSelect({ ...location, latitude: lat, longitude: lng })
            }
        }
    })

    return null
}

function InteractiveMap({
    onBoroughSelect,
    mapView,
    onLocationSelect,
    selectedBorough,
    selectedLocation,
    onReturnToOverview,
    hoveredBorough,
    onBoroughHover
}) {
    const [validationError, setValidationError] = useState(null)

    const selectedLocationBorough = selectedLocation
        ? getBoroughAtPoint(selectedLocation.latitude, selectedLocation.longitude)
        : null

    const selectedBounds = useMemo(() => {
        if (mapView !== 'detail' || !selectedBorough) return null
        const selectedFeature = boroughData.features.find(
            feature => feature.properties.boroname === selectedBorough
        )
        return selectedFeature ? L.geoJSON(selectedFeature).getBounds() : null
    }, [mapView, selectedBorough])

    const mapContent = (
        <>
            {validationError && <div role="alert">{validationError}</div>}
            <MapContainer
                center={OVERVIEW_CENTER}
                zoom={12}
                zoomSnap={0.25}
                maxBounds={MAP_BOUNDS}
                maxBoundsViscosity={1}
                zoomControl={false}
                style={{ height: '500px', width: '100%' }}
                className={mapView === 'boroughs' ? 'cs-leaflet-container map-mode-boroughs' : 'cs-leaflet-container'}
                // maxBounds={NYC_BOUNDS}
                // maxBoundsViscosity={1}
            >
                <MapController
                    selectedBounds={selectedBounds}
                    selectedLocation={selectedLocation}
                    mapView={mapView}
                />
                <LocationSelector
                    mapView={mapView}
                    onLocationSelect={onLocationSelect}
                    onValidationError={setValidationError}
                    selectedBorough={selectedBorough}
                    selectedLocation={selectedLocation}
                />
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {mapView === 'detail' &&
                    selectedLocation &&
                    selectedLocationBorough === selectedBorough && (
                        <Marker
                            position={[
                                selectedLocation.latitude,
                                selectedLocation.longitude
                            ]}
                        />
                    )}
                {mapView === 'boroughs' && (
                    <GeoJSON
                        data={boroughData}
                        style={feature => {
                            const borough = feature.properties.boroname
                            const colors = getBoroughColor(borough)
                            const isHovered = hoveredBorough === borough
                            return {
                                color: '#171712',
                                weight: isHovered ? 2.5 : 1.5,
                                opacity: 0.92,
                                fillColor: isHovered ? colors.hoverFill : colors.fill,
                                fillOpacity: isHovered ? 0.82 : 0.68
                            }
                        }}
                        onEachFeature={(feature, layer) => {
                            const borough = feature.properties.boroname
                            layer.on({
                                click: () => {
                                    setValidationError(null)
                                    onBoroughSelect(borough)
                                },
                                mouseover: () => onBoroughHover?.(borough),
                                mouseout: () => onBoroughHover?.(null)
                            })
                            layer.bindTooltip(
                                `<span class="cs-borough-tooltip-name">${getBoroughDisplayName(borough)}</span><span class="cs-borough-tooltip-hint">Click to explore streets</span>`,
                                {
                                    className: 'cs-borough-tooltip',
                                    direction: 'top',
                                    sticky: true,
                                    opacity: 1
                                }
                            )
                        }}
                    />
                )}
            </MapContainer>
        </>
    )

    return (
        <div className={`cs-map-stage ${mapView === 'boroughs' ? 'is-overview' : 'is-detail'}`}>
            <div className="cs-map-overlay-top">
                <div className="cs-map-overlay-left">
                    <span className="cs-map-mode-caption">
                        {mapView === 'detail' ? 'BOROUGH DETAIL' : 'NYC BOROUGH OVERVIEW'}
                    </span>
                    {mapView === 'detail' && selectedBorough && (
                        <span className="cs-map-active-borough">
                            <span
                                className="cs-swatch cs-swatch--sm"
                                style={{ backgroundColor: getBoroughColor(selectedBorough).fill }}
                                aria-hidden="true"
                            />
                            {getBoroughDisplayName(selectedBorough)}
                        </span>
                    )}
                    {mapView === 'detail' && (
                        <button
                            type="button"
                            className="cs-map-back-btn"
                            onClick={() => {
                                setValidationError(null)
                                onReturnToOverview()
                            }}
                        >
                            Back to boroughs
                        </button>
                    )}
                </div>
            </div>
            {mapContent}
            {mapView === 'boroughs' && (
                <div className="cs-map-legend" aria-label="Borough map key">
                    {['Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Staten Island'].map(borough => (
                        <span className="cs-legend-item" key={borough}>
                            <span className="cs-swatch cs-swatch--sm" style={{ backgroundColor: getBoroughColor(borough).fill }} aria-hidden="true" />
                            {getBoroughDisplayName(borough)}
                        </span>
                    ))}
                </div>
            )}
        </div>
    )
}

export default InteractiveMap
