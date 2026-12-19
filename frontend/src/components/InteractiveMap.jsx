import {
    MapContainer,
    TileLayer,
    GeoJSON,
    Marker,
    useMap,
    useMapEvents
} from 'react-leaflet'
import { useEffect, useRef, useState } from 'react'
import boroughData from '../data/nyc-boroughs.json'
import { getBoroughAtPoint } from '../utils/boroughs'
import { reverseGeocode } from '../services/geocodingService'
import 'leaflet/dist/leaflet.css'

const CITY_BOUNDS = [[40.49, -74.26], [40.91, -73.71]]

function MapController({ selectedBounds, selectedLocation, mapView }) {
    const map = useMap()
    useEffect(() => {
        if (mapView === 'boroughs') {
            map.fitBounds(CITY_BOUNDS)
        } else if (selectedBounds) {
            map.fitBounds(selectedBounds)
        }
    }, [mapView, selectedBounds, map])

    useEffect(() => {
        if (selectedLocation) {
            map.flyTo(
                [selectedLocation.latitude, selectedLocation.longitude],
                Math.max(map.getZoom(), 16)
            )
        }
    }, [selectedLocation, map])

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
    onReturnToOverview
}) {
    const [selectedBounds, setSelectedBounds] = useState(null)
    const [validationError, setValidationError] = useState(null)

    const selectedLocationBorough = selectedLocation
        ? getBoroughAtPoint(selectedLocation.latitude, selectedLocation.longitude)
        : null

    return (
        <>
            {validationError && <div role="alert">{validationError}</div>}
            {mapView === 'detail' && (
                <button
                    type="button"
                    onClick={() => {
                        setValidationError(null)
                        onReturnToOverview()
                    }}
                >
                    Back to boroughs
                </button>
            )}
            <MapContainer
                center={[40.7128, -74.0060]}
                zoom={12}
                style={{ height: '500px', width: '100%' }}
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
                {mapView === 'detail' && (
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                )}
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
                        onEachFeature={(feature, layer) => {
                            layer.on({
                                click: () => {
                                    setValidationError(null)
                                    onBoroughSelect(feature.properties.boroname)
                                    setSelectedBounds(layer.getBounds())
                                }
                            })
                        }}
                    />
                )}
            </MapContainer>
        </>
    )
}

export default InteractiveMap
