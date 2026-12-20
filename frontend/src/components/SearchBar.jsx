import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { searchLocations } from '../services/geocodingService'

function SearchBar({ placeholderText, onLocationSelect, selectedLocation }) {
    const [searchTerm, setSearchTerm] = useState('')
    const [suggestions, setSuggestions] = useState([])
    const [selectedSuggestion, setSelectedSuggestion] = useState(null)
    const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1)
    const [suggestionsOpen, setSuggestionsOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [feedback, setFeedback] = useState('')
    const [previousSelectedLocation, setPreviousSelectedLocation] = useState(selectedLocation)
    const navigate = useNavigate()
    const inputRef = useRef(null)

    // Keep external map selections in sync without a state-setting effect.
    if (selectedLocation !== previousSelectedLocation) {
        setPreviousSelectedLocation(selectedLocation)
        if (selectedLocation) {
            setSearchTerm(selectedLocation.name ?? '')
            setSelectedSuggestion(selectedLocation)
            setSuggestions([])
            setActiveSuggestionIndex(-1)
            setSuggestionsOpen(false)
            setIsLoading(false)
            setFeedback('')
        }
    }

    useEffect(() => {
        const selectionIsCurrent = selectedLocation &&
            selectedSuggestion === selectedLocation &&
            searchTerm === selectedLocation.name

        if (!searchTerm.trim() || selectionIsCurrent) return

        let ignore = false
        const timer = setTimeout(async () => {
            try {
                const data = await searchLocations(searchTerm)
                if (ignore) return
                setSuggestions(data)
                setActiveSuggestionIndex(-1)
                setFeedback(data.length ? '' : 'No supported NYC locations found.')
            } catch (error) {
                if (ignore) return
                setSuggestions([])
                setActiveSuggestionIndex(-1)
                setFeedback(error.message || 'Location search failed. Please try again.')
            } finally {
                if (!ignore) setIsLoading(false)
            }
        }, 500)

        return () => {
            ignore = true
            clearTimeout(timer)
        }
    }, [searchTerm, selectedLocation, selectedSuggestion])

    useEffect(() => {
        if (selectedLocation) inputRef.current?.focus()
    }, [selectedLocation])

    function selectSuggestion(suggestion) {
        const accepted = onLocationSelect(suggestion)
        if (accepted === false) {
            setSelectedSuggestion(null)
            setFeedback('Please select a location within a supported NYC borough.')
            return
        }

        setSuggestions([])
        setSuggestionsOpen(false)
        setActiveSuggestionIndex(-1)
        setFeedback('')
        setIsLoading(false)
        setSelectedSuggestion(suggestion)
        setSearchTerm(suggestion.name)
        inputRef.current?.focus()
    }

    function handleSearch() {
        if (!selectedSuggestion) {
            setFeedback('Choose a location from the suggestions before searching.')
            inputRef.current?.focus()
            return
        }

        navigate('/predict', {
            state: {
                location: selectedSuggestion
            }
        })
    }

    function handleKeyDown(event) {
        if (event.key === 'ArrowDown' && suggestionsOpen && suggestions.length) {
            event.preventDefault()
            setActiveSuggestionIndex(index =>
                Math.min(index + 1, suggestions.length - 1)
            )
        } else if (event.key === 'ArrowUp' && suggestionsOpen && suggestions.length) {
            event.preventDefault()
            setActiveSuggestionIndex(index =>
                index <= 0 ? suggestions.length - 1 : index - 1
            )
        } else if (event.key === 'Escape') {
            setSuggestionsOpen(false)
            setActiveSuggestionIndex(-1)
        } else if (event.key === 'Enter') {
            event.preventDefault()
            if (
                suggestionsOpen &&
                activeSuggestionIndex >= 0 &&
                suggestions[activeSuggestionIndex]
            ) {
                selectSuggestion(suggestions[activeSuggestionIndex])
            } else {
                handleSearch()
            }
        }
    }

    const activeSuggestionId = suggestionsOpen && activeSuggestionIndex >= 0
        ? `location-suggestion-${activeSuggestionIndex}`
        : undefined

    return (
        <div className="cs-search">
            <div className="search-container">
                <input
                    type="text"
                    placeholder={placeholderText}
                    value={searchTerm}
                    ref={inputRef}
                    role="combobox"
                    aria-autocomplete="list"
                    aria-controls="location-suggestions"
                    aria-expanded={suggestionsOpen && suggestions.length > 0}
                    aria-activedescendant={activeSuggestionId}
                    onChange={(event) => {
                        const nextSearchTerm = event.target.value
                        setSearchTerm(nextSearchTerm)
                        setSelectedSuggestion(null)
                        setSuggestions([])
                        setActiveSuggestionIndex(-1)
                        setSuggestionsOpen(Boolean(nextSearchTerm.trim()))
                        setIsLoading(Boolean(nextSearchTerm.trim()))
                        setFeedback('')
                    }}
                    onKeyDown={handleKeyDown}
                />

                <div
                    id="location-suggestions"
                    role="listbox"
                    aria-label="NYC location suggestions"
                    hidden={!suggestionsOpen}
                >
                    {suggestions.map((suggestion, index) => (
                        <div
                            id={`location-suggestion-${index}`}
                            key={`${suggestion.name}-${suggestion.latitude}-${suggestion.longitude}-${index}`}
                            role="option"
                            aria-selected={index === activeSuggestionIndex}
                            onMouseDown={event => event.preventDefault()}
                            onClick={() => selectSuggestion(suggestion)}
                        >
                            {suggestion.name}
                        </div>
                    ))}
                </div>
            </div>

            {isLoading && <div role="status">Searching locations...</div>}
            {feedback && <div role="status" aria-live="polite">{feedback}</div>}

            <button type="button" onClick={handleSearch}>
                Search
            </button>
        </div>
    )
}

export default SearchBar
