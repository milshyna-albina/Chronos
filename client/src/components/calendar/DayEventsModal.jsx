import '../../styles/calendar/day_modal.css';

function DayEventsModal({ dayData, dayNames, monthNames, onClose, onEventClick, onCreateClick, showEmptyState = false }) {
    if (!dayData) return null;

    const getEventTypeClass = (type) => {
        const normalized = String(type).toLowerCase();
        return `event-type-icon event-type-icon-${normalized}`;
    };

    const getExpandedWeekday = (date) => {
        const idx = (date.getDay() + 6) % 7;
        return dayNames[idx];
    };

    const monthLabel = dayData.monthName || (monthNames ? monthNames[dayData.fullDate.getMonth()] : '');

    const handleCreate = () => {
        if (!onCreateClick) return;
        const targetDay = {
            fullDate: dayData.fullDate,
            dayNumber: dayData.dayNumber
        };
        onClose();
        onCreateClick(targetDay);
    };

    return (
        <div className="calendar-modal-overlay" onClick={onClose}>
            <div className="day-events-modal" onClick={(e) => e.stopPropagation()}>
                <button type="button" className="day-events-modal-close" onClick={onClose}>
                    <span className="day-events-modal-close-icon" />
                </button>

                <div className="day-events-modal-header">
                    <span className="day-events-modal-weekday">
                        {getExpandedWeekday(dayData.fullDate)}
                    </span>
                    <span className="day-events-modal-number">{dayData.dayNumber}</span>
                    {monthLabel && (
                        <span className="day-events-modal-month">{monthLabel}</span>
                    )}
                </div>

                <div className="day-events-modal-list">
                    {dayData.events.length > 0 ? (
                        dayData.events.map(event => (
                            <div key={event.id} className="day-events-modal-item" style={{ backgroundColor: event.displayColor }}
                                onClick={(e) => { onClose(); onEventClick && onEventClick(e, event); }}>
                                <span className={getEventTypeClass(event.type)} title={event.type} />
                                <span className="day-events-modal-item-name">{event.name}</span>
                            </div>
                        ))
                    ) : (
                        showEmptyState && (
                            <div className="day-events-modal-empty">No events</div>
                        )
                    )}
                </div>

                {onCreateClick && (
                    <button type="button" className="day-events-modal-create" onClick={handleCreate}>
                        <span className="day-events-modal-create-plus" />
                        <span>Create Event</span>
                    </button>
                )}
            </div>
        </div>
    );
}

export default DayEventsModal;