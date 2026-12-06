import React from 'react';
import '../../../styles/calendar/views/month.css';

function MonthView({ weeks, dayNames, getEventsForDay, onDayClick, onEventClick }) {
    const getEventTypeClass = (type) => {
        const normalized = String(type).toLowerCase();
        return `event-type-icon event-type-icon-${normalized}`;
    };

    const isMultiDayEvent = (event) => {
        const start = new Date(event.startDate);
        const end = new Date(event.endDate);

        return start.toDateString() !== end.toDateString();
    };

    const renderEvents = (dayObj) => {
        return getEventsForDay(dayObj.fullDate).filter(event => !isMultiDayEvent(event))
            .map(event => (
                <div key={event.id} className="month-event" onClick={(e) => onEventClick(e, event)} style={{ backgroundColor: event.displayColor }}>
                    <span className={getEventTypeClass(event.type)} title={event.type} />
                    <span className="month-event-name">{event.name}</span>
                </div>
            ));
    };

    const renderMonthWeek = (week, weekIndex) => {
        const weekEvents = new Map();

        week.forEach((dayObj) => {
            if (!dayObj) return;

            const events = getEventsForDay(dayObj.fullDate).filter(isMultiDayEvent);

            events.forEach(event => {
                const eventId = event.id;

                if (weekEvents.has(eventId)) return;

                const eventStart = new Date(event.startDate);
                const eventEnd = new Date(event.endDate);

                const columns = [];

                week.forEach((day, index) => {
                    if (!day) return;

                    const dayStart = new Date(day.fullDate);
                    dayStart.setHours(0, 0, 0, 0);

                    const dayEnd = new Date(dayStart);
                    dayEnd.setDate(dayEnd.getDate() + 1);

                    if (eventStart < dayEnd && eventEnd >= dayStart) {
                        columns.push(index);
                    }
                });

                if (columns.length === 0) return;

                weekEvents.set(eventId, {
                    ...event,
                    startColumn: columns[0],
                    endColumn: columns[columns.length - 1] + 1
                });
            });
        });

        const lanes = [];

        Array.from(weekEvents.values()).sort((a, b) => a.startColumn - b.startColumn)
            .forEach(event => {
                let lane = 0;

                while (lanes[lane]?.some(item => event.startColumn < item.endColumn && event.endColumn > item.startColumn)) {
                    lane++;
                }

                if (!lanes[lane]) {
                    lanes[lane] = [];
                }

                lanes[lane].push(event);
            });

        const isLastWeek = weekIndex === weeks.length - 1;
        const dayRowClasses = [
            lanes.length === 0 ? 'month-week-end' : '',
            lanes.length === 0 && isLastWeek ? 'month-grid-bottom' : ''
        ].filter(Boolean).join(' ');

        return (
            <React.Fragment key={weekIndex}>
                <tr className={dayRowClasses}>
                    {week.map((dayObj, dayIndex) => (
                        <td key={dayIndex} className={`month-cell ${lanes.length === 0 ? 'month-cell-empty-week' : ''}`} onClick={() => dayObj && onDayClick(dayObj)}>
                            <div className={`month-day-number ${dayObj?.isOutside ? 'month-day-outside' : ''}`}>
                                {dayObj?.dayNumber || ''}
                            </div>
                            {dayObj && renderEvents(dayObj)}
                        </td>
                    ))}
                </tr>

                {lanes.map((lane, laneIndex) => {
                    const cells = [];
                    let column = 0;
                    const isLastLane = laneIndex === lanes.length - 1;
                    const laneRowClasses = [
                        isLastLane ? 'month-week-end' : '',
                        isLastLane && isLastWeek ? 'month-grid-bottom' : ''
                    ].filter(Boolean).join(' ');

                    while (column < 7) {
                        const event = lane.find(
                            item => item.startColumn === column
                        );

                        if (event) {
                            const span = event.endColumn - event.startColumn;

                            cells.push(
                                <td key={`event-${event.id}`} className={`month-lane-cell ${isLastLane ? 'month-lane-cell-last' : ''}`} colSpan={span}>
                                    <div className="month-event" style={{ backgroundColor: event.displayColor }} onClick={(e) => onEventClick(e, event)}>
                                        <span className={getEventTypeClass(event.type)} title={event.type} />
                                        <span className="month-event-name">{event.name}</span>
                                    </div>
                                </td>
                            );

                            column += span;
                        } else {
                            cells.push(
                                <td key={`empty-${column}`} className={`month-lane-cell ${isLastLane ? 'month-lane-cell-last' : ''}`}></td>
                            );

                            column++;
                        }
                    }

                    return (
                        <tr key={`lane-${weekIndex}-${laneIndex}`} className={laneRowClasses}>
                            {cells}
                        </tr>
                    );
                })}
            </React.Fragment>
        );
    };

    return (
        <div>
            <div className="month-weekdays">
                {dayNames.map(day => (
                    <div key={day} className="month-weekday">{day}</div>
                ))}
            </div>

            <div className="month-grid">
                <div className="month-grid-bg">
                    {dayNames.map((day, index) => (
                        <div key={day} className={`month-grid-col ${index >= 5 ? 'month-grid-col-weekend' : ''}`} />
                    ))}
                </div>

                <table className="month-table">
                    <tbody>
                    {weeks.map((week, weekIndex) => renderMonthWeek(week, weekIndex))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default MonthView;