import { getBoroughAtPoint } from '../utils/boroughs'

function getDistance(lat1, lon1, lat2, lon2) {
    const earthRadius = 6371000

    const toRadians = value => value * Math.PI / 180

    const dLat = toRadians(lat2 - lat1)
    const dLon = toRadians(lon2 - lon1)

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) ** 2

    return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

const NAMED_BUILDING_VALUES = new Set([
    'apartments', 'bungalow', 'commercial', 'detached', 'dormitory',
    'house', 'hotel', 'industrial', 'office', 'residential', 'retail',
    'school', 'university', 'warehouse'
])

const LANDMARK_OSM_KEYS = new Set([
    'aeroway', 'amenity', 'craft', 'emergency', 'healthcare', 'historic',
    'leisure', 'man_made', 'natural', 'office', 'public_transport',
    'railway', 'shop', 'sport', 'tourism'
])

const MAX_BUILDING_DISTANCE_METERS = 75
const MAX_LANDMARK_DISTANCE_METERS = 250
const MAX_ADDRESS_DISTANCE_METERS = 250
const DIRECT_LOCATION_DISTANCE_METERS = 25

function getFeatureDistance(latitude, longitude, feature) {
    const extent = feature.properties?.extent
    if (Array.isArray(extent) && extent.length === 4) {
        const [west, firstLatitude, east, secondLatitude] = extent.map(Number)
        const minLatitude = Math.min(firstLatitude, secondLatitude)
        const maxLatitude = Math.max(firstLatitude, secondLatitude)

        if (
            longitude >= west && longitude <= east &&
            latitude >= minLatitude && latitude <= maxLatitude
        ) {
            return 0
        }
    }

    const coordinates = feature.geometry?.coordinates
    if (!Array.isArray(coordinates) || coordinates.length < 2) return Infinity

    const [featureLongitude, featureLatitude] = coordinates.map(Number)
    if (!Number.isFinite(featureLatitude) || !Number.isFinite(featureLongitude)) {
        return Infinity
    }

    return getDistance(latitude, longitude, featureLatitude, featureLongitude)
}

function getNamedCandidates(features, latitude, longitude) {
    return features.flatMap(feature => {
        const properties = feature?.properties
        const name = typeof properties?.name === 'string'
            ? properties.name.trim()
            : ''

        if (!name) return []

        const distance = getFeatureDistance(latitude, longitude, feature)
        if (!Number.isFinite(distance)) return []

        return [{ feature, properties, name, distance }]
    })
}

function findClosestCandidate(candidates, predicate, maxDistance) {
    return candidates
        .filter(candidate =>
            predicate(candidate) && candidate.distance <= maxDistance
        )
        .sort((a, b) => a.distance - b.distance)[0]
}

function isNamedBuilding(candidate) {
    const { osm_key: osmKey, osm_value: osmValue, type } = candidate.properties
    return type === 'house' ||
        osmKey === 'building' ||
        osmKey?.startsWith('building:') ||
        NAMED_BUILDING_VALUES.has(osmValue)
}

function isNamedLandmark(candidate) {
    return LANDMARK_OSM_KEYS.has(candidate.properties.osm_key)
}

function getAddressName(properties) {
    const houseNumber = typeof properties.housenumber === 'string'
        ? properties.housenumber.trim()
        : ''
    const street = typeof properties.street === 'string'
        ? properties.street.trim()
        : ''
    const featureStreetName =
        properties.type === 'street' || properties.osm_key === 'highway'
            ? properties.name
            : ''
    const streetName = street || (
        typeof featureStreetName === 'string' ? featureStreetName.trim() : ''
    )

    if (houseNumber && streetName) return `${houseNumber} ${streetName}`
    if (streetName) return streetName
    return houseNumber || null
}

function createLocation(feature, name, latitude, longitude) {
    const properties = feature?.properties

    return {
        name,
        city: properties?.city,
        district: properties?.district,
        street: properties?.street,
        latitude,
        longitude
    }
}

function formatNearbyName(name, distance) {
    return distance > DIRECT_LOCATION_DISTANCE_METERS
        ? `Near ${name}`
        : name
}

async function searchLocations(query) {
    let response
    try {
        response = await fetch('https://photon.komoot.io/api/?q='
            + encodeURIComponent(query)
            + '&bbox=-74.26,40.49,-73.71,40.91')
    } catch {
        throw new Error('Location search is unavailable. Check your connection and try again.')
    }

    if (!response.ok) {
        throw new Error(`Location search failed (HTTP ${response.status}).`)
    }

    let data
    try {
        data = await response.json()
    } catch {
        throw new Error('Location search returned invalid data. Please try again.')
    }

    if (!Array.isArray(data?.features)) {
        throw new Error('Location search returned an unexpected response. Please try again.')
    }

    const locations = data.features.flatMap(feature => {
        const coordinates = feature?.geometry?.coordinates
        const name = typeof feature?.properties?.name === 'string'
            ? feature.properties.name.trim()
            : ''

        if (
            !name ||
            !Array.isArray(coordinates) ||
            coordinates.length < 2 ||
            typeof coordinates[0] !== 'number' ||
            typeof coordinates[1] !== 'number' ||
            !Number.isFinite(coordinates[0]) ||
            !Number.isFinite(coordinates[1]) ||
            !getBoroughAtPoint(coordinates[1], coordinates[0])
        ) {
            return []
        }

        return [{
            name,
            type: feature.properties.type,
            // Keep Photon’s original coordinates; borough lookup only filters.
            latitude: coordinates[1],
            longitude: coordinates[0]
        }]
    })

    const uniqueLocations = []

    locations.forEach(location => {
        const duplicate = uniqueLocations.some(existing =>
            existing.name === location.name &&
            existing.type === location.type &&
            getDistance(
                existing.latitude,
                existing.longitude,
                location.latitude,
                location.longitude
            ) < 100
        )

        if (!duplicate) {
            uniqueLocations.push(location)
        }
    })

    return uniqueLocations
}

async function reverseGeocode(latitude, longitude) {
    // Photon is a free, keyless service. A wider radius and a larger result
    // set allow us to find a nearby named place when the click is on a road,
    // park, or water feature without a direct name.
    const fallback = {
        name: `Selected location (${latitude.toFixed(5)}, ${longitude.toFixed(5)})`,
        latitude,
        longitude
    }

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 8000)

    try {
        const response = await fetch(
            `https://photon.komoot.io/reverse?lat=${latitude}&lon=${longitude}&radius=5&limit=20`,
            { signal: controller.signal }
        )
        if (!response.ok) return fallback

        const data = await response.json()
        const features = Array.isArray(data?.features) ? data.features : []
        const candidates = getNamedCandidates(features, latitude, longitude)

        const building = findClosestCandidate(
            candidates,
            isNamedBuilding,
            MAX_BUILDING_DISTANCE_METERS
        )
        if (building) {
            return createLocation(
                building.feature,
                formatNearbyName(building.name, building.distance),
                latitude,
                longitude
            )
        }

        const landmark = findClosestCandidate(
            candidates,
            isNamedLandmark,
            MAX_LANDMARK_DISTANCE_METERS
        )
        if (landmark) {
            return createLocation(
                landmark.feature,
                formatNearbyName(landmark.name, landmark.distance),
                latitude,
                longitude
            )
        }

        const address = features
            .map(feature => ({
                feature,
                distance: getFeatureDistance(latitude, longitude, feature),
                name: feature?.properties
                    ? getAddressName(feature.properties)
                    : null
            }))
            .filter(candidate =>
                candidate.name && candidate.distance <= MAX_ADDRESS_DISTANCE_METERS
            )
            .sort((a, b) => a.distance - b.distance)[0]

        if (address) {
            return createLocation(
                address.feature,
                formatNearbyName(address.name, address.distance),
                latitude,
                longitude
            )
        }

        return fallback
    } catch {
        // A failed or unavailable geocoder should not discard a valid map click.
        return fallback
    } finally {
        clearTimeout(timeout)
    }
}

export { searchLocations, reverseGeocode }
