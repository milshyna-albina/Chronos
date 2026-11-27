import { useState, useEffect, useRef } from 'react';
import { searchEvents } from '../../services/eventService.js';

function EventSearch({ onSelectEvent }) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [isInputVisible, setIsInputVisible] = useState(false);
    const [error, setError] = useState('');
    const containerRef = useRef(null);

    useEffect(() => {
        const trimmed = query.trim();
        if (!trimmed) return;

        const searchTimeout = setTimeout(async () => {
            setError('');
            try {
                const data = await searchEvents(trimmed, 30);
                setResults(data.events || []);
                setIsOpen(true);
            } catch (err) {
                setError(err.response?.data?.message || 'Search failed');
                setResults([]);
                setIsOpen(true);
            }
        }, 300);

        return () => clearTimeout(searchTimeout);
    }, [query]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setQuery('');
                setResults([]);
                setIsOpen(false);
                setIsInputVisible(false);
                setError('');
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleSelect = (event) => {
        setQuery('');
        setResults([]);
        setIsOpen(false);
        setIsInputVisible(false);
        setError('');
        onSelectEvent(event);
    };

    const handleQueryChange = (e) => {
        const value = e.target.value;
        setQuery(value);
        if (!value.trim()) {
            setResults([]);
            setIsOpen(false);
            setError('');
        }
    };

    return (
        <div className="event-search" ref={containerRef}>
            <button className="event-search-toggle" onClick={() => setIsInputVisible(prev => !prev)}>
                <span className="event-search-icon"></span>
            </button>

            {isInputVisible && (
                <div className="event-search-panel">
                    <div className="event-search-bar">
                        <input className="event-search-input" type="text" placeholder="Search events" value={query}
                            onChange={handleQueryChange} onFocus={() => { if (query.trim()) setIsOpen(true); }} autoFocus/>

                        {query && (
                            <button className="event-search-clear" onClick={() => { setQuery(''); setResults([]); setIsOpen(false); setError(''); }}>
                                Clear
                            </button>
                        )}
                    </div>

                    {isOpen && (
                        <div className="event-search-dropdown">
                            {error && <p className="event-search-message">{error}</p>}
                            {!error && results.length === 0 && <p className="event-search-message">No events found</p>}
                            {!error && results.map((ev) => (
                                <div className="event-search-item" key={`${ev.id}_${ev.startDate}`} onClick={() => handleSelect(ev)}>
                                    <div className="event-search-item-name">Name: {ev.name}</div>
                                    {ev.description && (
                                        <div className="event-search-item-desc">
                                            Description: {ev.description.length > 80 ? `${ev.description.slice(0, 80)}...` : ev.description}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default EventSearch;