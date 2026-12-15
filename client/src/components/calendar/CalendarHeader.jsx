import { useState, useEffect, useRef } from 'react';
import { getAvatarUrl } from '../../utils/avatar.js';
import EventSearch from '../event/EventSearch.jsx';
import '../../styles/calendar/header_calendar.css';

function CalendarHeader({ user, year, country, title, viewMode, onPrev, onNext, onToday, onViewModeChange, onSelectEvent, onViewProfile, onLogout, onToggleSidebar }) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const userMenuRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <header className={`calendar-header${isSearchOpen ? ' search-active' : ''}`}>
            <div className="calendar-header-left">
                <button type="button" className="calendar-header-menu" aria-label="Toggle sidebar" onClick={onToggleSidebar} />
                <span className="calendar-header-logo"></span>
                <span className="calendar-header-brand"></span>
            </div>

            {isSearchOpen ? (
                <EventSearch
                    isActive={isSearchOpen}
                    onClose={() => setIsSearchOpen(false)}
                    onSelectEvent={onSelectEvent}
                    year={year}
                    country={country}
                />
            ) : (
                <div className="calendar-header-nav">
                    <button type="button" className="calendar-today-btn" onClick={onToday}>Today</button>
                    <div className="calendar-nav-arrows">
                        <button type="button" className="calendar-nav-arrow" aria-label="Previous period" onClick={onPrev}>&lt;</button>
                        <button type="button" className="calendar-nav-arrow" aria-label="Next period" onClick={onNext}>&gt;</button>
                    </div>
                    <h2 className="calendar-header-title">{title}</h2>
                </div>
            )}

            <div className="calendar-header-right">
                {!isSearchOpen && (
                    <>
                        <button
                            type="button"
                            className="event-search-toggle"
                            title="Search"
                            onClick={() => setIsSearchOpen(true)}
                        >
                            <span className="event-search-icon"></span>
                        </button>

                        <select className="calendar-view-select" aria-label="Calendar view" value={viewMode} onChange={(e) => onViewModeChange(e.target.value)}>
                            <option value="week">Week</option>
                            <option value="month">Month</option>
                            <option value="year">Year</option>
                        </select>
                    </>
                )}

                <div className="calendar-header-user" ref={userMenuRef}>
                    <div className="calendar-header-user-info">
                        {user && <span className="calendar-header-login">{user.login}</span>}
                        {user && <span className="calendar-header-email">{user.email}</span>}
                    </div>
                    {user && (
                        <img className="avatar calendar-header-avatar" src={getAvatarUrl(user.avatarPath)} alt="" onClick={() => setIsMenuOpen(prev => !prev)} />
                    )}

                    {isMenuOpen && (
                        <div className="calendar-user-menu">
                            <button type="button" className="calendar-user-menu-item" onClick={() => { setIsMenuOpen(false); onViewProfile(); }}>
                                <span className="calendar-user-menu-icon calendar-user-menu-icon-profile"></span>
                                <span>View profile</span>
                            </button>
                            <button type="button" className="calendar-user-menu-item" onClick={() => { setIsMenuOpen(false); onLogout(); }}>
                                <span className="calendar-user-menu-icon calendar-user-menu-icon-logout"></span>
                                <span>Log out</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

export default CalendarHeader;
