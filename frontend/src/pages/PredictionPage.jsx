import { useLocation } from 'react-router-dom'
import { useState } from 'react'

function PredictionPage() {
    const routeLocation = useLocation()
    const selectedLocation = routeLocation.state?.location
    const [selectedDate, setSelectedDate] = useState(getTodayInNewYork())
    const [selectedHour, setSelectedHour] = useState('12')
    const [selectedPeriod, setSelectedPeriod] = useState('AM')
    const [prediction, setPrediction] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    function getTodayInNewYork() {
        const parts = new Intl.DateTimeFormat('en-US', {
            timeZone: 'America/New_York',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).formatToParts(new Date())

        const values = Object.fromEntries(parts.map(part => [part.type, part.value]))

        return `${values.year}-${values.month}-${values.day}`
    }

    function get24HourFormat(){
        let hour = parseInt(selectedHour, 10)
        if (selectedPeriod === 'PM' && hour !== 12) {
            hour += 12
        } else if (selectedPeriod === 'AM' && hour === 12) {
            hour = 0
        }
        return hour
    }

    async function handlePrediction() {
        if (!selectedDate) {
            setPrediction(null)
            setError('Please choose a date for your prediction.')
            return
        }

        const today = getTodayInNewYork()
        if (selectedDate < today) {
            setPrediction(null)
            setSelectedDate(today)
            return
        }
        const predictionData = {
            latitude: selectedLocation.latitude,
            longitude: selectedLocation.longitude,
            date: selectedDate,
            hour: get24HourFormat()
        }

        setLoading(true)
        setPrediction(null)
        setError(null)
        try {
            let response
            try {
                response = await fetch('http://127.0.0.1:8000/predict', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(predictionData)
                })
            } catch {
                setError('Unable to connect to the prediction service. Please check your connection and try again.')
                return
            }

            if (!response.ok) {
                let detailMessage = ''
                try {
                    const errorBody = await response.json()
                    if (typeof errorBody?.detail === 'string') {
                        detailMessage = errorBody.detail
                    } else if (Array.isArray(errorBody?.detail)) {
                        detailMessage = errorBody.detail
                            .map(item => typeof item?.msg === 'string' ? item.msg : '')
                            .filter(Boolean)
                            .join('; ')
                    }
                } catch {
                    // The status-based fallback below is sufficient for non-JSON errors.
                }
                setError(detailMessage || `Prediction request failed (HTTP ${response.status}).`)
                return
            }

            let result
            try {
                result = await response.json()
            } catch {
                throw new Error('Invalid prediction response')
            }

            if (
                typeof result.probability !== 'number' ||
                !Number.isFinite(result.probability) ||
                result.probability < 0 ||
                result.probability > 1 ||
                !['Low', 'Medium', 'High'].includes(result.risk_level)
            ) {
                throw new Error('Invalid prediction response')
            }

            setPrediction(result)

        } catch (error) {
            console.error('Prediction error:', error)
            setError(
                error.message === 'Invalid prediction response'
                    ? 'Received an invalid prediction from the server. Please try again.'
                    : 'Unable to get prediction. Please check your connection and try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div>
            <h1>Prediction Page</h1>
            {selectedLocation ? (
                <div>
                    <p>Name: {selectedLocation.name}</p>
                    <p>Latitude: {selectedLocation.latitude}</p>
                    <p>Longitude: {selectedLocation.longitude}</p>
                    <input
                        type="date"
                        value={selectedDate}
                        min={getTodayInNewYork()}
                        required
                        onChange={(e) => {
                            setSelectedDate(e.target.value)
                            setError(null)
                        }}
                    />
                    <div>
                        <select
                            value={selectedHour}
                            onChange={(e) => setSelectedHour(e.target.value)}
                        >
                            {Array.from({ length: 12 }, (_, i) => i + 1).map(hour => (
                                <option key={hour} value={hour}>
                                    {hour}
                                </option>
                            ))}
                        </select>

                        <select
                            value={selectedPeriod}
                            onChange={(e) => setSelectedPeriod(e.target.value)}
                        >
                            <option value="AM">AM</option>
                            <option value="PM">PM</option>
                        </select>
                    </div>
                    <p>
                        Date: {new Date(`${selectedDate}T12:00:00`).toLocaleDateString('en-US', {
                            month: '2-digit',
                            day: '2-digit',
                            year: 'numeric'
                        })}
                    </p>
                    <p>Selected Hour: {String(get24HourFormat()).padStart(2, '0')}:00</p>
                    <button onClick={handlePrediction} disabled={loading}>
                        {loading ? 'Predicting...' : 'Predict Risk'}
                    </button>

                    {prediction && (
                        <div>
                            <h2>Prediction Result</h2>
                            <p>Risk Level: {prediction.risk_level}</p>
                            <p>Probability: {(prediction.probability * 100).toFixed(2)}%</p>
                        </div>
                    )}
                    {error && (
                        <div>
                            <p>{error}</p>
                        </div>
                    )}
                </div>
            ) : (
                <p>Please select a location from the Explore page before making a prediction.</p>
            )
        }
        </div>
    )
}

export default PredictionPage
