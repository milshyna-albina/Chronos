import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../context/AuthContext.js';
import { getCalendarsWithEvents } from '../../services/calendarService.js';
import { deleteEvent } from '../../services/eventService.js';
import CalendarHeader from './CalendarHeader.jsx';
import CalendarList from './CalendarList.jsx';
import EventForm from '../event/EventForm.jsx';
import EventDetails from '../event/EventDetails.jsx';
import CalendarView from './CalendarView.jsx';
import TagForm from '../tag/TagForm.jsx';
import {monthNames, dayNames, getWeekNumber, getFetchDates, generateMonthGrid, generateWeekGrid} from '../../utils/calendar.js';
import {CALENDAR_COLOR, HOLIDAY_COLOR} from "../../utils/colors.js";
import { getHolidays } from '../../services/holidayService.js';
import { getTags, createTag, updateTag, deleteTag } from '../../services/tagService.js';
import '../../styles/calendar/sidebar.css';

const prepareEvent = (event, calendar, permissions) => ({
    ...event,
    calendarId: calendar.id,
    displayColor: event.color || calendar.color || CALENDAR_COLOR,
    calendarName: calendar.name,
    eventCreator: event.createdBy?.login || event.createdBy?.email,
    ...permissions
});

const getEventPermissions = (event, calendars, user) => {
    const userId = String(user?.id);
    const calendarId = String(
        event.calendarId?.id || event.calendarId
    );
    const isOwned = calendars.owned.some(c => String(c.id) === calendarId);
    if (isOwned) {
        return {
            isEditable: true,
            isDeletable: true,
            isShareable: true
        };
    }
    const sharedCal = calendars.shared.find(c => String(c.id) === calendarId);
    const calendarMember = sharedCal?.sharedWith?.find(
        member => String(member.user?.id || member.user) === userId
    );
    const isCreator = String(event.createdBy?.id || event.createdBy) === userId;
    const isCalendarEditor = calendarMember?.role === 'editor';
    const eventMember = event.participants?.find(
        participant => String(participant.user?.id || participant.user) === userId
    );
    const isEventEditor = eventMember?.role === 'editor' && eventMember?.status === 'accepted';
    return {
        isEditable: isCreator || isCalendarEditor || isEventEditor,
        isDeletable: isCreator || isCalendarEditor,
        isShareable: isCreator || isCalendarEditor || isEventEditor
    };
};

function CalendarGrid({ searchedEvent, onSelectEvent, onViewProfile, onProfileClick, onLogout, onCreateEventPage }) {
    const { user } = useAuthContext();
    const navigate = useNavigate();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [calendars, setCalendars] = useState({ owned: [], shared: [], invitedEvents: [] });
    const [error, setError] = useState('');
    const [selectedDate, setSelectedDate] = useState(null);
    const [hasSelectedTime, setHasSelectedTime] = useState(false);
    const [viewingEvent, setViewingEvent] = useState(null);
    const [editingEvent, setEditingEvent] = useState(null);
    const [viewMode, setViewMode] = useState('month');
    const getYear = currentDate.getFullYear();
    const getMonth = currentDate.getMonth();
    const currentTimestamp = currentDate.getTime();
    const [holidays, setHolidays] = useState([]);
    const [selectedTagIds, setSelectedTagIds] = useState([]);
    const [tags, setTags] = useState([]);
    const [showCreateTagForm, setShowCreateTagForm] = useState(false);
    const [editingTag, setEditingTag] = useState(null);
    const [miniCalDate, setMiniCalDate] = useState(new Date());
    const [showHolidays, setShowHolidays] = useState(true);
    const [isTagsOpen, setIsTagsOpen] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(() => window.innerWidth > 710);
    const [isCreateEventPageOpen, setIsCreateEventPageOpen] = useState(false);
    const handledSearchedEventRef = useRef(null);

    const fetchCalendarData = useCallback(() => {
        const current = new Date(currentTimestamp);
        const { startDateStr, endDateStr } = getFetchDates(viewMode, current);

        return getCalendarsWithEvents(startDateStr, endDateStr).then(data => {
            setError('');
            setCalendars(data);
        }).catch(err => {
            setError(err.response?.data?.message || 'Server error');
        });
    }, [currentTimestamp, viewMode]);

    const fetchTags = useCallback(() => {
        return getTags()
            .then(data => {
                const list = Array.isArray(data) ? data : (data.tags || []);
                setTags(list);
            })
            .catch(err => {
                console.error('Failed to load tags:', err);
            });
    }, []);

    useEffect(() => {
        void fetchCalendarData();
    }, [fetchCalendarData]);

    useEffect(() => {
        getHolidays(getYear)
            .then(data => setHolidays(data.holidays || []))
            .catch(err => {
                console.error('Failed to load holidays:', err);
            });
    }, [getYear, user?.country]);

    useEffect(() => {
        void fetchTags();
    }, [fetchTags]);

    useEffect(() => {
        if (!searchedEvent?.data || handledSearchedEventRef.current === searchedEvent) return;
        handledSearchedEventRef.current = searchedEvent;
        const foundEvent = searchedEvent.data;

        if (foundEvent.isHoliday) {
            const d = new Date(foundEvent.startDate);
            const localStart = new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0);
            const localEnd = new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999);

            const preparedHoliday = {
                ...foundEvent,
                startDate: localStart,
                endDate: localEnd,
                isAllDay: true,
                calendarId: 'holidays',
                calendarName: 'Holidays',
                displayColor: foundEvent.color || HOLIDAY_COLOR,
                isEditable: false,
                isDeletable: false,
                isShareable: false,
                isHoliday: true
            };

            Promise.resolve().then(() => {
                setCurrentDate(localStart);
                setMiniCalDate(localStart);
                setSelectedDate(null);
                setHasSelectedTime(false);
                setEditingEvent(null);
                setIsCreateEventPageOpen(false);
                setViewingEvent(preparedHoliday);
            });
            return;
        }

        const permissions = getEventPermissions(foundEvent, calendars, user);
        const prepared = prepareEvent(
            foundEvent,
            {
                id: String(foundEvent.calendarId?.id || foundEvent.calendarId),
                name: foundEvent.calendarName,
                color: foundEvent.calendarColor
            },
            permissions
        );
        Promise.resolve().then(() => {
            setCurrentDate(new Date(foundEvent.startDate));
            setMiniCalDate(new Date(foundEvent.startDate));
            setSelectedDate(null);
            setHasSelectedTime(false);
            setEditingEvent(null);
            setIsCreateEventPageOpen(false);
            setViewingEvent(prepared);
        });
    }, [searchedEvent, calendars, user]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.repeat || e.ctrlKey || e.metaKey || e.shiftKey) return;

            const tag = e.target.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable) {
                return;
            }

            if (e.altKey && e.code === 'KeyC' && !selectedDate && !editingEvent && !isCreateEventPageOpen) {
                e.preventDefault();
                setViewingEvent(null);
                setEditingEvent(null);
                setHasSelectedTime(false);
                setSelectedDate(new Date());
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedDate, editingEvent, isCreateEventPageOpen]);

    useEffect(() => {
        const mediaQuery = window.matchMedia('(max-width: 710px)');
        const handleChange = (e) => {
            setIsSidebarOpen(!e.matches);
            if (e.matches) {
                setShowCreateTagForm(false);
                setEditingTag(null);
            }
        };
        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
    }, []);


    const handlePrev = () => {
        let nextDate;
        if (viewMode === 'week') {
            nextDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() - 7);
        } else if (viewMode === 'year') {
            nextDate = new Date(currentDate.getFullYear() - 1, currentDate.getMonth(), 1);
        } else {
            nextDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
        }
        setCurrentDate(nextDate);
        setMiniCalDate(nextDate);
        setSelectedDate(null);
        setHasSelectedTime(false);
        setViewingEvent(null);
        setEditingEvent(null);
    };

    const handleNext = () => {
        let nextDate;
        if (viewMode === 'week') {
            nextDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 7);
        } else if (viewMode === 'year') {
            nextDate = new Date(currentDate.getFullYear() + 1, currentDate.getMonth(), 1);
        } else {
            nextDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
        }
        setCurrentDate(nextDate);
        setMiniCalDate(nextDate);
        setSelectedDate(null);
        setHasSelectedTime(false);
        setViewingEvent(null);
        setEditingEvent(null);
    };

    const handleToday = () => {
        setCurrentDate(new Date());
        setMiniCalDate(new Date());
        setSelectedDate(null);
        setHasSelectedTime(false);
        setViewingEvent(null);
        setEditingEvent(null);
    };

    const handleViewModeChange = (mode) => {
        setViewMode(mode);
        setSelectedDate(null);
        setHasSelectedTime(false);
        setViewingEvent(null);
        setEditingEvent(null);
    };

    const handleDayClick = (dayObj) => {
        setSelectedDate(dayObj.fullDate);
        setHasSelectedTime(Boolean(dayObj.hasTime));
        setViewingEvent(null);
        setEditingEvent(null);
    };

    const handleOpenCreatePage = () => {
        if (onCreateEventPage) {
            onCreateEventPage();
            return;
        }
        navigate('/events/new');
    };

    const handleEventClick = (e, event) => {
        e.stopPropagation();
        setViewingEvent(event);
        setSelectedDate(null);
        setHasSelectedTime(false);
        setEditingEvent(null);
    };

    const handleMonthSelect = (monthIndex) => {
        setViewMode('month');
        setCurrentDate(new Date(getYear, monthIndex, 1));
        setMiniCalDate(new Date(getYear, monthIndex, 1));
    };

    const handleDeleteEvent = async (calendarId, eventId, deleteData) => {
        setError('');
        try {
            await deleteEvent(calendarId, eventId, deleteData);
            setViewingEvent(null);
            await fetchCalendarData();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete event');
        }
    };

    const handleTagToggle = (tagId) => {
        setSelectedTagIds(prev =>
            prev.includes(tagId)
                ? prev.filter(id => id !== tagId)
                : [...prev, tagId]
        );
    };

    const handleCreateTag = async (tagData) => {
        setError('');
        await createTag(tagData);
        setShowCreateTagForm(false);
        await fetchTags();
    };

    const handleUpdateTag = async (tagData) => {
        setError('');
        await updateTag(tagData.id, { name: tagData.name, color: tagData.color });
        setEditingTag(null);
        await fetchTags();
        await fetchCalendarData();
    };

    const handleDeleteTag = async (tagId) => {
        setError('');
        try {
            await deleteTag(tagId);
            setTags(prev => prev.filter(tag => String(tag.id) !== String(tagId)));
            setSelectedTagIds(prev => prev.filter(id => String(id) !== String(tagId)));
            if (editingTag?.id === tagId) {
                setEditingTag(null);
            }
            await fetchCalendarData();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete tag');
        }
    };

    const weeks = generateMonthGrid(currentDate);
    const currentWeekDays = generateWeekGrid(currentDate);
    const miniMonthDays = generateMonthGrid(miniCalDate).flat();

    const ownedEvents = calendars.owned.flatMap(calendar => {
        if (calendar.isHidden) return [];
        return (calendar.events || []).map(event =>
            prepareEvent(event, calendar, getEventPermissions(event, calendars, user))
        );
    });

    const sharedEvents = calendars.shared.flatMap(calendar => {
        const myMemberData = calendar.sharedWith?.find(
            member => String(member.user?.id || member.user) === String(user?.id)
        );
        if (myMemberData?.isHidden) return [];
        return (calendar.events || []).map(event =>
            prepareEvent(event, calendar, getEventPermissions(event, calendars, user))
        );
    });

    const invitedEventsList = (calendars.invitedEvents || []).map(event =>
        prepareEvent(
            event,
            {
                id: event.calendarId?.id,
                name: event.calendarId?.name,
                color: CALENDAR_COLOR
            },
            getEventPermissions(event, calendars, user)
        )
    );

    const holidayEvents = holidays.map(holiday => {
        const d = new Date(holiday.startDate);
        return {
            ...holiday,
            startDate: new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0),
            endDate: new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999),
            calendarId: 'holidays',
            calendarName: 'Holidays',
            displayColor: holiday.color,
            isEditable: false,
            isDeletable: false,
            isShareable: false,
            isHoliday: true
        };
    });

    const userEvents = [...ownedEvents, ...sharedEvents, ...invitedEventsList];

    const sortedUserTags = [...tags].sort((a, b) => {
        if (a.createdAt && b.createdAt) {
            return new Date(a.createdAt) - new Date(b.createdAt);
        }
        return String(a.id).localeCompare(String(b.id));
    });

    const availableTagsMap = new Map();
    sortedUserTags.forEach(tag => {
        if (tag?.id && !availableTagsMap.has(tag.id)) {
            availableTagsMap.set(tag.id, {
                id: tag.id,
                name: tag.name,
                color: tag.color
            });
        }
    });
    userEvents.forEach(event => {
        (event.tags || []).forEach(tag => {
            if (tag?.id && !availableTagsMap.has(tag.id)) {
                availableTagsMap.set(tag.id, {
                    id: tag.id,
                    name: tag.name,
                    color: tag.color
                });
            }
        });
    });

    const ownedTagIds = new Set(tags.map(tag => String(tag.id)));
    const availableTags = Array.from(availableTagsMap.values());

    const allEvents = showHolidays ? [...userEvents, ...holidayEvents] : [...userEvents];

    const filteredEvents = selectedTagIds.length === 0
        ? allEvents
        : allEvents.filter(event => (event.tags || []).some(tag => selectedTagIds.includes(tag?.id)));

    const getEventsForDay = (fullDate) => {
        const targetTime = new Date(fullDate.getFullYear(), fullDate.getMonth(), fullDate.getDate()).getTime();
        return filteredEvents.filter(event => {
            const startDate = new Date(event.startDate);
            const endDate = new Date(event.endDate);
            const startTime = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate()).getTime();
            const endTime = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate()).getTime();
            return targetTime >= startTime && targetTime <= endTime;
        });
    };

    const isSameDay = (a, b) => (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );

    if (isCreateEventPageOpen) {
        return (
            <div className="event-page-shell">
                <CalendarHeader
                    user={user}
                    year={getYear}
                    country={user?.country}
                    title={viewMode === 'year' ? getYear : `${monthNames[getMonth]} ${getYear}`}
                    viewMode={viewMode}
                    onPrev={handlePrev}
                    onNext={handleNext}
                    onToday={handleToday}
                    onViewModeChange={handleViewModeChange}
                    onSelectEvent={onSelectEvent}
                    onViewProfile={onViewProfile}
                    onProfileClick={onProfileClick}
                    onLogout={onLogout}
                    onToggleSidebar={() => setIsCreateEventPageOpen(false)}
                />

                <div className="event-page-content">
                    <EventForm
                        selectedDate={new Date()}
                        calendars={calendars}
                        user={user}
                        isPage
                        onSuccess={() => {
                            setIsCreateEventPageOpen(false);
                            void fetchCalendarData();
                        }}
                        onCancel={() => setIsCreateEventPageOpen(false)}
                    />
                </div>
            </div>
        );
    }

    return (
        <div className="calendar-shell">
            <CalendarHeader
                user={user}
                year={getYear}
                country={user?.country}
                title={viewMode === 'year' ? getYear : `${monthNames[getMonth]} ${getYear}`}
                viewMode={viewMode}
                onPrev={handlePrev}
                onNext={handleNext}
                onToday={handleToday}
                onViewModeChange={handleViewModeChange}
                onSelectEvent={onSelectEvent}
                onViewProfile={onViewProfile}
                onProfileClick={onProfileClick}
                onLogout={onLogout}
                onToggleSidebar={() => setIsSidebarOpen(prev => !prev)}
            />

            <div className={`calendar-layout ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
                <aside className="calendar-sidebar">
                    <button className="sidebar-create-btn" onClick={handleOpenCreatePage}>
                        <span className="sidebar-create-plus"></span>
                        <span>Create Event</span>
                    </button>

                    <div className="mini-calendar">
                        <div className="mini-calendar-header">
                            <span className="mini-calendar-title">{monthNames[miniCalDate.getMonth()]} {miniCalDate.getFullYear()}</span>
                            <div className="mini-calendar-nav">
                                <button className="mini-calendar-arrow" onClick={() => setMiniCalDate(new Date(miniCalDate.getFullYear(), miniCalDate.getMonth() - 1, 1))}>&lt;</button>
                                <button className="mini-calendar-arrow" onClick={() => setMiniCalDate(new Date(miniCalDate.getFullYear(), miniCalDate.getMonth() + 1, 1))}>&gt;</button>
                            </div>
                        </div>

                        <div className="mini-calendar-card">
                            <div className="mini-calendar-weekdays">
                                {dayNames.map(day => (
                                    <span key={day}>{day}</span>
                                ))}
                            </div>
                            <div className="mini-calendar-days">
                                {miniMonthDays.map((cell, index) => {
                                    const active = isSameDay(cell.fullDate, currentDate);
                                    const classes = [
                                        'mini-calendar-day',
                                        cell.isOutside ? 'mini-calendar-day-outside' : '',
                                        active ? 'mini-calendar-day-active' : ''
                                    ].filter(Boolean).join(' ');

                                    return (
                                        <button key={index} className={classes} onClick={() => { setCurrentDate(cell.fullDate); setMiniCalDate(cell.fullDate); }}>
                                            {cell.dayNumber}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <CalendarList
                        calendars={calendars}
                        user={user}
                        onUpdate={fetchCalendarData}
                        showHolidays={showHolidays}
                        onToggleHolidays={() => setShowHolidays(prev => !prev)}
                    />

                    <div className="sidebar-section">
                        <div className="sidebar-section-header">
                            <h3 className="sidebar-section-title">Tags</h3>
                            <div className="sidebar-section-controls">
                                <button className="sidebar-header-btn" onClick={() => setShowCreateTagForm(prev => !prev)}>+</button>
                                <button className="sidebar-header-btn" onClick={() => setIsTagsOpen(prev => !prev)}>
                                    <span className={`sidebar-arrow ${isTagsOpen ? '' : 'sidebar-arrow-down'}`}>^</span>
                                </button>
                            </div>
                        </div>

                        {showCreateTagForm && (
                            <TagForm
                                onSubmit={handleCreateTag}
                                onCancel={() => setShowCreateTagForm(false)}
                            />
                        )}

                        {isTagsOpen && (
                            <div className="sidebar-card">
                                {availableTags.length > 0 ? (
                                    <ul className="sidebar-list">
                                        {availableTags.map(tag => {
                                            const isChecked = selectedTagIds.includes(tag.id);
                                            const isOwned = ownedTagIds.has(String(tag.id));
                                            return (
                                                <li key={tag.id} className="sidebar-item-row">
                                                    <div className="sidebar-item-main">
                                                        <button className="sidebar-checkbox" style={{ backgroundColor: tag.color, borderColor: tag.color }} onClick={() => handleTagToggle(tag.id)}>
                                                            {isChecked && <span className="sidebar-check-icon"></span>}
                                                        </button>
                                                        <span className="sidebar-item-name">{tag.name}</span>
                                                    </div>
                                                    {isOwned && (
                                                        <div className="sidebar-item-actions">
                                                            <button className="sidebar-icon-btn sidebar-icon-edit" title="Edit" onClick={() => setEditingTag(tag)} />
                                                            <button className="sidebar-icon-btn sidebar-icon-delete" title="Delete" onClick={() => handleDeleteTag(tag.id)} />
                                                        </div>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                ) : (
                                    <p className="sidebar-empty-text">No tags</p>
                                )}
                            </div>
                        )}

                        {editingTag && (
                            <TagForm
                                key={editingTag.id}
                                tag={editingTag}
                                onSubmit={handleUpdateTag}
                                onCancel={() => setEditingTag(null)}
                            />
                        )}
                    </div>
                </aside>

                <main className="calendar-main">
                    {error && <p>{error}</p>}

                    <CalendarView
                        viewMode={viewMode}
                        weeks={weeks}
                        dayNames={dayNames}
                        monthNames={monthNames}
                        getYear={getYear}
                        getEventsForDay={getEventsForDay}
                        currentWeekDays={currentWeekDays}
                        getWeekNumber={getWeekNumber}
                        onDayClick={handleDayClick}
                        onEventClick={handleEventClick}
                        onMonthSelect={handleMonthSelect}
                    />

                    {(selectedDate || editingEvent) && (
                        <EventForm
                            selectedDate={selectedDate}
                            hasSelectedTime={hasSelectedTime}
                            eventToEdit={editingEvent}
                            calendars={calendars}
                            user={user}
                            onSuccess={() => {
                                setSelectedDate(null);
                                setHasSelectedTime(false);
                                setEditingEvent(null);
                                void fetchCalendarData();
                            }}
                            onCancel={() => {
                                if (editingEvent) {
                                    setViewingEvent(editingEvent);
                                }
                                setSelectedDate(null);
                                setHasSelectedTime(false);
                                setEditingEvent(null);
                            }}
                        />
                    )}

                    {viewingEvent && (
                        <EventDetails
                            event={viewingEvent}
                            onClose={() => setViewingEvent(null)}
                            onEdit={(ev) => {
                                setEditingEvent(ev);
                                setViewingEvent(null);
                            }}
                            onDelete={handleDeleteEvent}
                            onUpdate={fetchCalendarData}
                        />
                    )}
                </main>
            </div>
        </div>
    );
}

export default CalendarGrid;