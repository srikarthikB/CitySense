import boroughData from '../data/nyc-boroughs.json'

const BOUNDARY_TOLERANCE = 1e-10

function isPointOnSegment(latitude, longitude, [x1, y1], [x2, y2]) {
    const deltaX = x2 - x1
    const deltaY = y2 - y1
    const segmentLength = Math.hypot(deltaX, deltaY)
    const crossProduct = (longitude - x1) * deltaY - (latitude - y1) * deltaX
    const distance = segmentLength === 0
        ? Math.hypot(longitude - x1, latitude - y1)
        : Math.abs(crossProduct) / segmentLength

    return distance <= BOUNDARY_TOLERANCE &&
        longitude >= Math.min(x1, x2) - BOUNDARY_TOLERANCE &&
        longitude <= Math.max(x1, x2) + BOUNDARY_TOLERANCE &&
        latitude >= Math.min(y1, y2) - BOUNDARY_TOLERANCE &&
        latitude <= Math.max(y1, y2) + BOUNDARY_TOLERANCE
}

function isPointInRing(latitude, longitude, ring) {
    let inside = false
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i]
        const [xj, yj] = ring[j]
        if (isPointOnSegment(latitude, longitude, ring[i], ring[j])) return true
        const intersects = ((yi > latitude) !== (yj > latitude)) &&
            (longitude < ((xj - xi) * (latitude - yi)) / (yj - yi) + xi)
        if (intersects) inside = !inside
    }
    return inside
}

export function getBoroughAtPoint(latitude, longitude) {
    if (
        latitude < 40.49 ||
        latitude > 40.91 ||
        longitude < -74.26 ||
        longitude > -73.71
    ) {
        return null
    }

    const feature = boroughData.features.find(({ geometry }) => {
        const polygons = geometry.type === 'Polygon'
            ? [geometry.coordinates]
            : geometry.coordinates

        return polygons.some(([outer, ...holes]) =>
            isPointInRing(latitude, longitude, outer) &&
            !holes.some(hole => isPointInRing(latitude, longitude, hole))
        )
    })

    return feature?.properties?.boroname || null
}
