export const BOROUGH_LIST = [
    'Manhattan',
    'Brooklyn',
    'Queens',
    'Bronx',
    'Staten Island',
]

const BOROUGH_DISPLAY_NAMES = {
    Manhattan: 'Manhattan',
    Brooklyn: 'Brooklyn',
    Queens: 'Queens',
    Bronx: 'The Bronx',
    'Staten Island': 'Staten Island',
}

export const BOROUGH_COLORS = {
    Manhattan: { fill: '#C3A66A', hoverFill: '#D4B97E' },
    Brooklyn: { fill: '#3D91D5', hoverFill: '#54A4E3' },
    Queens: { fill: '#5B8A72', hoverFill: '#6FA188' },
    Bronx: { fill: '#C65C40', hoverFill: '#D87256' },
    'Staten Island': { fill: '#D8CBA9', hoverFill: '#E6DBC0' },
}

export function getBoroughDisplayName(borough) {
    return BOROUGH_DISPLAY_NAMES[borough] || borough || ''
}

export function getBoroughColor(borough) {
    return BOROUGH_COLORS[borough] || BOROUGH_COLORS.Manhattan
}
