/**
 * Deterministic multi-octave procedural geometry for the Hero-to-Explore
 * vertical paper/map tear reveal.
 *
 * Generates interlocking Left and Right SVG clip paths, slightly inset deckled
 * fiber-rim polygons (representing the raw inner edge of heavy archival paper),
 * and soft fracture centerline coordinates in pixel-matched SVG space so the
 * tear maintains crisp, natural proportions at any viewport aspect ratio.
 */

function createSeededRandom(seed) {
    let state = seed >>> 0
    return () => {
        state = (state * 1664525 + 1013904223) >>> 0
        return state / 4294967296
    }
}

function formatNum(value) {
    return value.toFixed(2)
}

function buildPolygonPath(points) {
    if (!points.length) return ''
    const commands = [`M ${formatNum(points[0].x)} ${formatNum(points[0].y)}`]
    for (let i = 1; i < points.length; i += 1) {
        commands.push(`L ${formatNum(points[i].x)} ${formatNum(points[i].y)}`)
    }
    commands.push('Z')
    return commands.join(' ')
}

function buildOpenPath(points) {
    if (!points.length) return ''
    const commands = [`M ${formatNum(points[0].x)} ${formatNum(points[0].y)}`]
    for (let i = 1; i < points.length; i += 1) {
        commands.push(`L ${formatNum(points[i].x)} ${formatNum(points[i].y)}`)
    }
    return commands.join(' ')
}

function buildCssPolygon(points, width, height) {
    if (!points.length) return ''
    const coords = points.map((pt) => {
        const px = ((pt.x / width) * 100).toFixed(3)
        const py = ((pt.y / height) * 100).toFixed(3)
        return `${px}% ${py}%`
    })
    return `polygon(${coords.join(', ')})`
}

/**
 * Computes viewport-scaled tear path strings (both SVG path data and CSS
 * percentage polygon strings for bulletproof hardware-accelerated clipping).
 */
export function buildTearGeometry(width, height) {
    const w = Math.max(320, Math.round(width || 1440))
    const h = Math.max(320, Math.round(height || 900))
    const rand = createSeededRandom(20260916)

    // Number of vertical segments adapts gently with height so tooth density
    // stays consistent across laptops, desktops, and ultrawide monitors.
    const segments = Math.max(64, Math.min(116, Math.round(h / 10)))
    const seamPoints = []
    const leftFiberEdge = []
    const rightFiberEdge = []

    const centerX = w * 0.5
    // Keep horizontal excursion proportional to height so rips feel natural
    // regardless of whether the screen is 16:10, 16:9, or narrow split-pane.
    const macroAmp = Math.min(w * 0.036, h * 0.056)
    const midAmp = Math.min(w * 0.016, h * 0.026)
    const fineAmp = Math.min(w * 0.006, h * 0.009)

    // Random phase anchors for smooth, organic S-curve drift down the middle
    const phaseA = rand() * Math.PI * 2
    const phaseB = rand() * Math.PI * 2
    let walk = 0

    for (let i = 0; i <= segments; i += 1) {
        const t = i / segments
        const y = t * h

        // Natural wandering curve drifting organically around the center of "CITYSENSE"
        const macro =
            Math.sin(t * Math.PI * 2.15 + phaseA) * macroAmp * 0.72 +
            Math.cos(t * Math.PI * 4.4 + phaseB) * macroAmp * 0.36

        // Mean-reverting random walk creates believable hand-ripped ledges
        walk = walk * 0.62 + (rand() - 0.5) * midAmp * 1.55

        // Irregular sharp fibrous notches (stronger away from extreme corners)
        const edgeDampen = 0.6 + 0.4 * Math.sin(t * Math.PI)
        const micro = (rand() - 0.5) * fineAmp * 2.2 * edgeDampen

        // Occasional sharper paper-pull snags for authentic organic asymmetry
        const snagRoll = rand()
        let snag = 0
        if (snagRoll > 0.9 && i > 2 && i < segments - 2) {
            snag = (rand() > 0.5 ? 1 : -1) * midAmp * (0.85 + rand() * 1.05)
        } else if (snagRoll < 0.09 && i > 3 && i < segments - 3) {
            snag = (rand() > 0.5 ? 1 : -1) * midAmp * (0.5 + rand() * 0.65)
        }

        const x = centerX + macro + walk + micro + snag
        seamPoints.push({ x, y })

        // Exposed torn-paper inner rim varies organically between 2.4px and 8.5px
        // so it reads like raw fibrous stock rather than a uniform stroked border.
        const leftRimWidth = 2.4 + rand() * 4.8 + (Math.abs(snag) > midAmp * 0.5 ? 2.4 : 0)
        const rightRimWidth = 2.4 + rand() * 4.8 + (Math.abs(snag) > midAmp * 0.5 ? 2.4 : 0)

        leftFiberEdge.push({ x: x - leftRimWidth, y })
        rightFiberEdge.push({ x: x + rightRimWidth, y })
    }

    const overshoot = 24

    const leftClipPoints = [
        { x: -overshoot, y: -overshoot },
        { x: seamPoints[0].x, y: -overshoot },
        ...seamPoints,
        { x: seamPoints[seamPoints.length - 1].x, y: h + overshoot },
        { x: -overshoot, y: h + overshoot }
    ]

    const rightClipPoints = [
        { x: seamPoints[0].x, y: -overshoot },
        { x: w + overshoot, y: -overshoot },
        { x: w + overshoot, y: h + overshoot },
        { x: seamPoints[seamPoints.length - 1].x, y: h + overshoot },
        ...[...seamPoints].reverse()
    ]

    // Ribbon polygon hugging each torn edge (raw archival paper fiber edge)
    const leftFiberPoints = [
        ...seamPoints,
        ...[...leftFiberEdge].reverse()
    ]

    const rightFiberPoints = [
        ...rightFiberEdge,
        ...[...seamPoints].reverse()
    ]

    // CSS percentage clip polygons with slight outer overshoot to avoid
    // edge hairlines during subtle peel rotation.
    const leftCssPoints = [
        { x: -overshoot, y: -overshoot },
        { x: seamPoints[0].x, y: -overshoot },
        ...seamPoints,
        { x: seamPoints[seamPoints.length - 1].x, y: h + overshoot },
        { x: -overshoot, y: h + overshoot }
    ]

    const rightCssPoints = [
        { x: seamPoints[0].x, y: -overshoot },
        { x: w + overshoot, y: -overshoot },
        { x: w + overshoot, y: h + overshoot },
        { x: seamPoints[seamPoints.length - 1].x, y: h + overshoot },
        ...[...seamPoints].reverse()
    ]

    return {
        width: w,
        height: h,
        leftClipPath: buildPolygonPath(leftClipPoints),
        rightClipPath: buildPolygonPath(rightClipPoints),
        leftClipPolygon: buildCssPolygon(leftCssPoints, w, h),
        rightClipPolygon: buildCssPolygon(rightCssPoints, w, h),
        leftFiberPath: buildPolygonPath(leftFiberPoints),
        rightFiberPath: buildPolygonPath(rightFiberPoints),
        leftDeckleLine: buildOpenPath(seamPoints),
        rightDeckleLine: buildOpenPath(seamPoints),
        seamLine: buildOpenPath(seamPoints)
    }
}
