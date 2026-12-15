import { useState, useEffect, useRef, useCallback } from 'react';
import { searchEvents } from '../../services/eventService.js';

function EventSearch({ isActive, onClose, onSelectEvent, year, country }) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [error, setError] = useState('');
    const containerRef = useRef(null);

    const resetAndClose = useCallback(() => {
        setQuery('');
        setResults([]);
        setIsDropdownOpen(false);
        setError('');
        onClose();
    }, [onClose]);

    useEffect(() => {
        if (!isActive) return;
        const trimmed = query.trim();
        if (!trimmed) return;

        const searchTimeout = setTimeout(async () => {
            setError('');
            try {
                const data = await searchEvents(trimmed, 30, { year, country });
                setResults(data.events || []);
                setIsDropdownOpen(true);
            } catch (err) {
                setError(err.response?.data?.message || 'Search failed');
                setResults([]);
                setIsDropdownOpen(true);
            }
        }, 300);

        return () => clearTimeout(searchTimeout);
    }, [query, isActive]);

    useEffect(() => {
        if (!isActive) return;

        const handleClickOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                resetAndClose();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isActive, resetAndClose]);

    if (!isActive) return null;

    const handleSelect = (event) => {
        resetAndClose();
        onSelectEvent(event);
    };

    const handleQueryChange = (e) => {
        const value = e.target.value;
        setQuery(value);
        if (!value.trim()) {
            setResults([]);
            setIsDropdownOpen(false);
            setError('');
        }
    };

    return (
        <div className="event-search-expanded" ref={containerRef}>
            <div className="event-search-bar">
                <span className="event-search-input-icon" />
                <input className="event-search-input" type="text" placeholder="search events..." value={query}
                    onChange={handleQueryChange} onFocus={() => { if (query.trim()) setIsDropdownOpen(true); }} autoFocus />
                <button type="button" className="event-search-close" onClick={resetAndClose}>
                    <span className="event-search-close-icon" />
                </button>
            </div>

            {isDropdownOpen && (
                <div className="event-search-dropdown">
                    {error && <p className="event-search-message">{error}</p>}
                    {!error && results.length === 0 && <p className="event-search-message">No events found</p>}
                    {!error && results.map((ev) => {
                        const eventType = String(ev.type).toLowerCase();
                        return (
                            <div className="event-search-item" key={`${ev.id}_${ev.startDate}`} onClick={() => handleSelect(ev)}>
                                <span className={`event-type-icon event-type-icon-${eventType}`} title={ev.type} />
                                <div className="event-search-item-content">
                                    <div className="event-search-item-name">{ev.name}</div>
                                    {ev.description && (
                                        <div className="event-search-item-desc">
                                            {ev.description}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}


                </div>
            )}
        </div>
    );
}

export default EventSearch;