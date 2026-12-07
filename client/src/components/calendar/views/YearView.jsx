import { useState } from 'react';
import '../../../styles/calendar/views/year.css';

function YearView({ monthNames, dayNames, getYear, getEventsForDay, onMonthSelect, onDayClick, onEventClick }) {
    const [expandedDay, setExpandedDay] = useState(null);

    const today = new Date();
    const isCurrentYear = today.getFullYear() === getYear;
    const currentMonth = today.getMonth();
    const currentDay = today.getDate();

    const getEventTypeClass = (type) => {
        const normalized = String(type).toLowerCase();
        return `event-type-icon event-type-icon-${normalized}`;
    };

    const getExpandedWeekday = (date) => {
        const idx = (date.getDay() + 6) % 7;
        return dayNames[idx];
    };

    const handleDateClick = (monthIndex, day) => {
        const fullDate = new Date(getYear, monthIndex, day);
        const events = getEventsForDay ? getEventsForDay(fullDate) : [];

        setExpandedDay({
            fullDate,
            dayNumber: day,
            monthName: monthNames[monthIndex],
            events
        });
    };

    const handleCreateForDay = () => {
        if (!expandedDay || !onDayClick) return;
        const dayObj = {
            fullDate: expandedDay.fullDate,
            dayNumber: expandedDay.dayNumber
        };
        setExpandedDay(null);
        onDayClick(dayObj);
    };

    const renderMiniMonth = (monthIndex) => {
        const daysInMonth = new Date(getYear, monthIndex + 1, 0).getDate();
        const firstDay = new Date(getYear, monthIndex, 1).getDay();
        const startDay = firstDay === 0 ? 6 : firstDay - 1;
        const days = [];

        for (let i = 0; i < startDay; i++) {
            days.push(null);
        }

        for (let i = 1; i <= daysInMonth; i++) {
            days.push(i);
        }

        while (days.length < 42) {
            days.push(null);
        }

        const monthWeeks = [];
        for (let i = 0; i < 42; i += 7) {
            monthWeeks.push(days.slice(i, i + 7));
        }

        return (
            <div key={monthNames[monthIndex]} className="year-month-card">
                <div className="year-month-title" onClick={() => onMonthSelect(monthIndex)}>
                    {monthNames[monthIndex]}
                </div>

                <table className="year-month-table">
                    <thead>
                    <tr>
                        {dayNames.map(day => (
                            <th key={day} className="year-weekday-header">
                                {day.substring(0, 2)}
                            </th>
                        ))}
                    </tr>
                    </thead>
                    <tbody>
                    {monthWeeks.map((week, weekIndex) => (
                        <tr key={weekIndex}>
                            {week.map((day, dayIndex) => {
                                const isToday = isCurrentYear && currentMonth === monthIndex && day === currentDay;
                                const dayEvents = day && getEventsForDay ? getEventsForDay(new Date(getYear, monthIndex, day)) : [];
                                const hasEvents = dayEvents.length > 0;
                                const cellClasses = ['year-day-cell', isToday ? 'year-day-today' : '', hasEvents && !isToday ? 'year-day-has-events' : ''].filter(Boolean).join(' ');

                                return (
                                    <td key={dayIndex} className={cellClasses}>
                                        {day && (
                                            <span className="year-day-number" onClick={() => handleDateClick(monthIndex, day)}>
                                                {day}
                                            </span>
                                        )}
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        );
    };

    return (
        <div>
            <div className="year-grid">
                {monthNames.map((_, index) => renderMiniMonth(index))}
            </div>

            {expandedDay && (
                <div className="calendar-modal-overlay" onClick={() => setExpandedDay(null)}>
                    <div className="year-day-modal" onClick={(e) => e.stopPropagation()}>
                        <button type="button" className="year-day-modal-close" onClick={() => setExpandedDay(null)}>
                            <span className="year-day-modal-close-icon" />
                        </button>
                        <div className="year-day-modal-header">
                            <span className="year-day-modal-weekday">{getExpandedWeekday(expandedDay.fullDate)}</span>
                            <span className="year-day-modal-number">{expandedDay.dayNumber}</span>
                            <span className="year-day-modal-month">{expandedDay.monthName}</span>
                        </div>
                        <div className="year-day-modal-list">
                            {expandedDay.events.length > 0 ? (
                                expandedDay.events.map(event => (
                                    <div key={event.id} className="year-day-modal-event"
                                         style={{ backgroundColor: event.displayColor }}
                                         onClick={(e) => { setExpandedDay(null); onEventClick && onEventClick(e, event); }}
                                    >
                                        <span className={getEventTypeClass(event.type)} title={event.type} />
                                        <span className="year-day-modal-event-name">{event.name}</span>
                                    </div>
                                ))
                            ) : (
                                <div className="year-day-modal-empty">No events</div>
                            )}
                        </div>
                        {onDayClick && (
                            <button type="button" className="year-day-modal-create" onClick={handleCreateForDay}>
                                <span className="year-day-modal-create-plus" />
                                <span>Create Event</span>
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default YearView;