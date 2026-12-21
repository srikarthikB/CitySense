import { useMemo, useState } from 'react'
import boroughData from '../../data/nyc-boroughs.json'
import { BOROUGH_LIST, getBoroughColor, getBoroughDisplayName } from '../../constants/boroughs'

const SVG_WIDTH = 520
const SVG_HEIGHT = 440
const PADDING = 34

// Reference point matching the real NYC coordinates shown on the CitySense hero artwork.
const REF_POINT = {
    lat: 40.7128,
    lng: -74.006,
    label: 'Lower Manhattan',
    coordText: '40.7128° N, 74.0060° W',
}

function collectBounds(geoJson) {
    let minLng = Infinity
    let maxLng = -Infinity
    let minLat = Infinity
    let maxLat = -Infinity

    for (const feature of geoJson.features) {
        const polygons = feature.geometry.coordinates
        for (const polygon of polygons) {
            for (const ring of polygon) {
                for (const [lng, lat] of ring) {
                    if (lng < minLng) minLng = lng
                    if (lng > maxLng) maxLng = lng
                    if (lat < minLat) minLat = lat
                    if (lat > maxLat) maxLat = lat
                }
            }
        }
    }

    return { minLng, maxLng, minLat, maxLat }
}

function NycCartographyMap({
    variant = 'editorial',
    activeStage = null,
    caption = 'New York City five-borough boundary reference',
}) {
    const [hoveredBorough, setHoveredBorough] = useState(null)

    const { boroughPaths, project, gridLatLines, gridLngLines } = useMemo(() => {
        const bounds = collectBounds(boroughData)
        const cosLat = Math.cos(((bounds.minLat + bounds.maxLat) / 2) * (Math.PI / 180))

        const geoW = (bounds.maxLng - bounds.minLng) * cosLat
        const geoH = bounds.maxLat - bounds.minLat
        const drawW = SVG_WIDTH - PADDING * 2
        const drawH = SVG_HEIGHT - PADDING * 2
        const scale = Math.min(drawW / geoW, drawH / geoH)

        const renderedW = geoW * scale
        const renderedH = geoH * scale
        const offsetX = (SVG_WIDTH - renderedW) / 2
        const offsetY = (SVG_HEIGHT - renderedH) / 2

        const projectFn = (lng, lat) => {
            const x = offsetX + (lng - bounds.minLng) * cosLat * scale
            const y = offsetY + (bounds.maxLat - lat) * scale
            return [x, y]
        }

        const paths = boroughData.features.map((feature) => {
            const name = feature.properties.boroname
            const segments = []

            for (const polygon of feature.geometry.coordinates) {
                for (const ring of polygon) {
                    if (!ring.length) continue
                    const pts = ring.map(([lng, lat]) => {
                        const [x, y] = projectFn(lng, lat)
                        return `${x.toFixed(1)},${y.toFixed(1)}`
                    })
                    segments.push(`M${pts.join('L')}Z`)
                }
            }

            return {
                name,
                d: segments.join(' '),
            }
        })

        const lats = [40.55, 40.65, 40.75, 40.85].map((lat) => ({
            lat,
            y: projectFn(bounds.minLng, lat)[1],
            label: `${lat.toFixed(2)}° N`,
        }))

        const lngs = [-74.2, -74.0, -73.8].map((lng) => ({
            lng,
            x: projectFn(lng, bounds.minLat)[0],
            label: `${Math.abs(lng).toFixed(2)}° W`,
        }))

        return {
            boroughPaths: paths,
            project: projectFn,
            gridLatLines: lats,
            gridLngLines: lngs,
        }
    }, [])

    const [pinX, pinY] = project(REF_POINT.lng, REF_POINT.lat)
    const isWorkflow = variant === 'workflow'
    const isAnalyzing = isWorkflow && activeStage === 3
    const showMarker = isWorkflow && activeStage !== null
    const showTimeArc = isWorkflow && activeStage === 2
    const showOutcomeKey = isWorkflow && activeStage === 4

    // Compute subtle analysis vectors from borough anchors only during Stage 3.
    const analysisAnchors = useMemo(() => {
        const coords = [
            [-73.965, 40.782],
            [-73.944, 40.678],
            [-73.794, 40.728],
            [-73.864, 40.844],
            [-74.15, 40.579],
        ]
        return coords.map(([lng, lat]) => project(lng, lat))
    }, [project])

    const activeBoroughLabel = hoveredBorough
        ? getBoroughDisplayName(hoveredBorough)
        : isWorkflow
            ? activeStage === 1
                ? 'Coordinate selected'
                : activeStage === 2
                    ? 'Future date and hour set'
                    : activeStage === 3
                        ? 'Historical pattern lookup'
                        : activeStage === 4
                            ? 'Expected risk returned'
                            : 'Select a stage to inspect'
            : 'Five NYC boroughs'

    return (
        <figure className={`cs-carto-figure cs-carto-figure--${variant}`}>
            <div className="cs-carto-frame">
                <div className="cs-carto-topbar">
                    <span className="cs-carto-label">{activeBoroughLabel}</span>
                    <span className="cs-carto-coords tabular-nums">{REF_POINT.coordText}</span>
                </div>

                <svg
                    className="cs-carto-svg"
                    viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                    role="img"
                    aria-label="Map outline of New York City's five boroughs generated from CitySense GeoJSON boundaries"
                >
                    <g className="cs-carto-grid" aria-hidden="true">
                        {gridLatLines.map((line) => (
                            <g key={line.lat}>
                                <line x1="0" y1={line.y} x2={SVG_WIDTH} y2={line.y} />
                                <text x="10" y={line.y - 5}>{line.label}</text>
                            </g>
                        ))}
                        {gridLngLines.map((line) => (
                            <g key={line.lng}>
                                <line x1={line.x} y1="0" x2={line.x} y2={SVG_HEIGHT} />
                                <text x={line.x + 5} y={SVG_HEIGHT - 10}>{line.label}</text>
                            </g>
                        ))}
                    </g>

                    <g className="cs-carto-boroughs">
                        {boroughPaths.map(({ name, d }) => {
                            const palette = getBoroughColor(name)
                            const isHovered = hoveredBorough === name
                            const isManhattanActive = isWorkflow && activeStage !== null && name === 'Manhattan'
                            const fillOpacity = isHovered
                                ? 0.52
                                : isManhattanActive
                                    ? 0.42
                                    : isWorkflow
                                        ? 0.18
                                        : 0.24
                            const strokeColor = isHovered || isManhattanActive
                                ? palette.hoverFill
                                : isAnalyzing
                                    ? 'rgba(61, 145, 213, 0.55)'
                                    : 'rgba(216, 203, 169, 0.34)'

                            return (
                                <path
                                    key={name}
                                    d={d}
                                    fill={palette.fill}
                                    fillOpacity={fillOpacity}
                                    stroke={strokeColor}
                                    strokeWidth={isHovered || isManhattanActive ? 1.5 : 0.9}
                                    className="cs-carto-path"
                                    onMouseEnter={() => setHoveredBorough(name)}
                                    onMouseLeave={() => setHoveredBorough(null)}
                                />
                            )
                        })}
                    </g>

                    {isAnalyzing && (
                        <g className="cs-carto-analysis" aria-hidden="true">
                            {analysisAnchors.map(([ax, ay], idx) => (
                                <line
                                    key={idx}
                                    x1={ax}
                                    y1={ay}
                                    x2={pinX}
                                    y2={pinY}
                                    stroke="#3D91D5"
                                    strokeWidth="1"
                                    strokeDasharray="4 4"
                                    opacity="0.72"
                                />
                            ))}
                        </g>
                    )}

                    {showTimeArc && (
                        <g className="cs-carto-time-ring" aria-hidden="true">
                            <circle
                                cx={pinX}
                                cy={pinY}
                                r="32"
                                fill="none"
                                stroke="#c3a66a"
                                strokeWidth="1"
                                strokeDasharray="3 4"
                                opacity="0.85"
                            />
                            <line
                                x1={pinX}
                                y1={pinY}
                                x2={pinX}
                                y2={pinY - 22}
                                stroke="#d9c292"
                                strokeWidth="1.25"
                            />
                            <line
                                x1={pinX}
                                y1={pinY}
                                x2={pinX + 16}
                                y2={pinY + 6}
                                stroke="#d9c292"
                                strokeWidth="1.25"
                            />
                        </g>
                    )}

                    {showMarker && (
                        <g className="cs-carto-pin" aria-hidden="true">
                            <circle
                                cx={pinX}
                                cy={pinY}
                                r={isAnalyzing ? 18 : 13}
                                fill="none"
                                stroke={isAnalyzing ? '#3D91D5' : showOutcomeKey ? '#C65C40' : '#c3a66a'}
                                strokeWidth="1.2"
                                opacity="0.8"
                            />
                            <line x1={pinX - 24} y1={pinY} x2={pinX - 8} y2={pinY} stroke="#ece3cb" strokeWidth="0.9" opacity="0.65" />
                            <line x1={pinX + 8} y1={pinY} x2={pinX + 24} y2={pinY} stroke="#ece3cb" strokeWidth="0.9" opacity="0.65" />
                            <line x1={pinX} y1={pinY - 24} x2={pinX} y2={pinY - 8} stroke="#ece3cb" strokeWidth="0.9" opacity="0.65" />
                            <line x1={pinX} y1={pinY + 8} x2={pinX} y2={pinY + 24} stroke="#ece3cb" strokeWidth="0.9" opacity="0.65" />
                            <circle
                                cx={pinX}
                                cy={pinY}
                                r="4.5"
                                fill={isAnalyzing ? '#3D91D5' : showOutcomeKey ? '#C65C40' : '#c3a66a'}
                                stroke="#12120e"
                                strokeWidth="1.5"
                            />
                        </g>
                    )}
                </svg>

                {showOutcomeKey ? (
                    <div className="cs-carto-outcome-key" aria-label="Prediction risk tiers">
                        <span className="cs-carto-key-item">
                            <span className="cs-carto-swatch" style={{ backgroundColor: '#D8CBA9' }} aria-hidden="true" />
                            Low risk
                        </span>
                        <span className="cs-carto-key-item">
                            <span className="cs-carto-swatch" style={{ backgroundColor: '#C3A66A' }} aria-hidden="true" />
                            Medium risk
                        </span>
                        <span className="cs-carto-key-item">
                            <span className="cs-carto-swatch" style={{ backgroundColor: '#C65C40' }} aria-hidden="true" />
                            High risk
                        </span>
                    </div>
                ) : (
                    <div className="cs-carto-legend" aria-label="Borough color key">
                        {BOROUGH_LIST.map((borough) => (
                            <button
                                key={borough}
                                type="button"
                                className={`cs-carto-legend-btn${hoveredBorough === borough ? ' is-active' : ''}`}
                                onMouseEnter={() => setHoveredBorough(borough)}
                                onMouseLeave={() => setHoveredBorough(null)}
                                onFocus={() => setHoveredBorough(borough)}
                                onBlur={() => setHoveredBorough(null)}
                            >
                                <span
                                    className="cs-carto-swatch"
                                    style={{ backgroundColor: getBoroughColor(borough).fill }}
                                    aria-hidden="true"
                                />
                                <span>{getBoroughDisplayName(borough)}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>
            <figcaption className="cs-carto-caption">{caption}</figcaption>
        </figure>
    )
}

export default NycCartographyMap
