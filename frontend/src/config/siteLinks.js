const readPublicUrl = (value) => (typeof value === 'string' ? value.trim() : '')

export const siteLinks = {
    repository: 'https://github.com/srikarthikB/CitySense',
    githubProfile: 'https://github.com/srikarthikB',
    crimeDataset: 'https://data.cityofnewyork.us/d/qgea-i56i?utm_source=chatgpt.com',
    leaflet: 'https://leafletjs.com/',
    openStreetMap: 'https://www.openstreetmap.org/',
    photon: 'https://photon.komoot.io/',
    xgboost: 'https://xgboost.readthedocs.io/',
    contactEmail: readPublicUrl(import.meta.env.VITE_CONTACT_EMAIL) || 'sri2006karthik@gmail.com',
    linkedin: readPublicUrl(import.meta.env.VITE_LINKEDIN_URL) || 'https://www.linkedin.com/in/sri-karthik-b-060106324/',
    instagram: readPublicUrl(import.meta.env.VITE_INSTAGRAM_URL) || 'https://www.instagram.com/karthik__616/',
}

// Keep the working model name easy to update when the product name is settled.
export const modelDisplayName = 'R2-D2 | CitySense Crime Prediction Model'
