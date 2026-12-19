import SearchBar from '../components/SearchBar'
import InteractiveMap from '../components/InteractiveMap'
import { getBoroughAtPoint } from '../utils/boroughs'
import {useState} from 'react'

function ExplorePage() {
    const [selectedLocation, setSelectedLocation] = useState(null)
    const [selectedBorough, setSelectedBorough] = useState(null)
    const [mapView, setMapView] = useState('boroughs')
    const [selectionError, setSelectionError] = useState(null)

    function handleLocationSelect(location) {
        const borough = getBoroughAtPoint(location.latitude, location.longitude)
        if (!borough) {
            setSelectionError('Please select a location within a supported NYC borough.')
            return false
        }

        setSelectionError(null)
        setSelectedLocation(location)
        setSelectedBorough(borough)
        setMapView('detail')
        return true
    }

    return (
        <div>
            <h2>Explore Page</h2>
            <SearchBar
                placeholderText="Search for NYC streets, landmarks and places..."
                onLocationSelect={handleLocationSelect}
                selectedLocation={selectedLocation}
            />
            {selectionError && <div role="alert">{selectionError}</div>}
            {selectedLocation && (
                <div>
                    <h3>Selected Location:</h3>
                    <p>Name: {selectedLocation.name}</p>
                    <p>Latitude: {selectedLocation.latitude}</p>
                    <p>Longitude: {selectedLocation.longitude}</p>
                </div>
            )}
            {selectedBorough && (
                <div>
                    <h3>Selected Borough: {selectedBorough}</h3>
                </div>
            )}
            <InteractiveMap
                mapView={mapView}
                selectedBorough={selectedBorough}
                selectedLocation={selectedLocation}
                onBoroughSelect={(borough) => {
                    setSelectionError(null)
                    setSelectedBorough(borough)
                    setMapView('detail')
                }}
                onLocationSelect={handleLocationSelect}
                onReturnToOverview={() => {
                    setSelectionError(null)
                    setSelectedBorough(null)
                    setMapView('boroughs')
                }}
            />
        </div>
    )
}

export default ExplorePage
