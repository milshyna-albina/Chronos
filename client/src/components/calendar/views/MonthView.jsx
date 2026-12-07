import { useState } from 'react';
import '../../../styles/calendar/views/month.css';

function MonthView({ weeks, dayNames, getEventsForDay, onDayClick, onEventClick }) {
    const [expandedDay, setExpandedDay] = useState(null);

    const getEventTypeClass = (type) => {
        const normalized = String(type).toLowerCase();
        return `event-type-icon event-type-icon-${normalized}`;
    };

    const isMultiDayEvent = (event) => {
        const start = new Date(event.startDate);
        const end = new Date(event.endDate);

        return start.toDateString() !== end.toDateString();
    };

    const handleMoreClick = (e, dayObj, dayEvents) => {
        e.stopPropagation();
        setExpandedDay({
            fullDate: dayObj.fullDate,
            dayNumber: dayObj.dayNumber,
            events: dayEvents
        });
    };

    const buildWeekSlots = (week, maxSlots) => {
        const weekEvents = new Map();

        week.forEach((dayObj) => {
            if (!dayObj) return;

            const events = getEventsForDay(dayObj.fullDate).filter(isMultiDayEvent);

            events.forEach(event => {
                if (weekEvents.has(event.id)) return;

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

                weekEvents.set(event.id, {
                    ...event,
                    startColumn: columns[0],
                    endColumn: columns[columns.length - 1] + 1
                });
            });
        });

        const sortedMultiEvents = Array.from(weekEvents.values()).sort((a, b) => {
            if (a.startColumn !== b.startColumn) return a.startColumn - b.startColumn;
            return (b.endColumn - b.startColumn) - (a.endColumn - a.startColumn);
        });

        const dayAllEvents = week.map(dayObj => (dayObj ? getEventsForDay(dayObj.fullDate) : []));
        const dayHasMore = dayAllEvents.map(events => events.length > maxSlots);
        const dayMaxEventSlot = dayHasMore.map(hasMore => (hasMore ? maxSlots - 1 : maxSlots));

        const visibleMultiBars = [];
        const occupiedSlots = Array.from({ length: 7 }, () => new Set());

        const findFirstFreeSlot = (col) => {
            for (let s = 0; s < dayMaxEventSlot[col]; s++) {
                if (!occupiedSlots[col].has(s)) return s;
            }
            return -1;
        };

        sortedMultiEvents.forEach(event => {
            let col = event.startColumn;

            while (col < event.endColumn) {
                const startSlot = findFirstFreeSlot(col);
                if (startSlot === -1) {
                    col++;
                    continue;
                }

                let segEnd = col + 1;
                while (
                    segEnd < event.endColumn &&
                    startSlot < dayMaxEventSlot[segEnd] &&
                    !occupiedSlots[segEnd].has(startSlot)
                    ) {
                    segEnd++;
                }

                for (let c = col; c < segEnd; c++) {
                    occupiedSlots[c].add(startSlot);
                }

                visibleMultiBars.push({
                    ...event,
                    segKey: `${event.id}-${col}`,
                    slot: startSlot,
                    startCol: col,
                    span: segEnd - col
                });

                col = segEnd;
            }
        });

        const daySingleItems = [];
        const dayMoreItems = [];

        week.forEach((dayObj, colIndex) => {
            if (!dayObj) return;

            const allEvents = dayAllEvents[colIndex];
            const singleEvents = allEvents.filter(ev => !isMultiDayEvent(ev));
            const maxSlot = dayMaxEventSlot[colIndex];

            let singleIdx = 0;
            let shownCount = occupiedSlots[colIndex].size;

            for (let slot = 0; slot < maxSlot; slot++) {
                if (occupiedSlots[colIndex].has(slot)) continue;
                if (singleIdx < singleEvents.length) {
                    daySingleItems.push({
                        event: singleEvents[singleIdx],
                        col: colIndex,
                        slot
                    });
                    singleIdx++;
                    shownCount++;
                }
            }

            if (dayHasMore[colIndex]) {
                const hiddenCount = allEvents.length - shownCount;
                dayMoreItems.push({
                    dayObj,
                    col: colIndex,
                    slot: maxSlots - 1,
                    hiddenCount,
                    allEvents
                });
            }
        });

        return { visibleMultiBars, daySingleItems, dayMoreItems };
    };

    const renderBreakpointLayer = (week, weekIndex, maxSlots, layerClass) => {
        const { visibleMultiBars, daySingleItems, dayMoreItems } = buildWeekSlots(week, maxSlots);

        return (
            <div className={`month-week-events ${layerClass}`}>
                {visibleMultiBars.map(bar => (
                    <div
                        key={`multi-${weekIndex}-${bar.segKey}`}
                        className="month-event month-event-positioned"
                        style={{
                            backgroundColor: bar.displayColor,
                            gridColumn: `${bar.startCol + 1} / span ${bar.span}`,
                            gridRow: bar.slot + 1
                        }}
                        onClick={(e) => onEventClick(e, bar)}
                    >
                        <span className={getEventTypeClass(bar.type)} title={bar.type} />
                        <span className="month-event-name">{bar.name}</span>
                    </div>
                ))}

                {daySingleItems.map(item => (
                    <div
                        key={`single-${weekIndex}-${item.col}-${item.event.id}`}
                        className="month-event month-event-positioned"
                        style={{
                            backgroundColor: item.event.displayColor,
                            gridColumn: item.col + 1,
                            gridRow: item.slot + 1
                        }}
                        onClick={(e) => onEventClick(e, item.event)}
                    >
                        <span className={getEventTypeClass(item.event.type)} title={item.event.type} />
                        <span className="month-event-name">{item.event.name}</span>
                    </div>
                ))}

                {dayMoreItems.map(more => (
                    <button
                        key={`more-${weekIndex}-${more.col}`}
                        type="button"
                        className="month-more-btn"
                        style={{
                            gridColumn: more.col + 1,
                            gridRow: more.slot + 1
                        }}
                        onClick={(e) => handleMoreClick(e, more.dayObj, more.allEvents)}
                    >
                        +{more.hiddenCount} more
                    </button>
                ))}
            </div>
        );
    };

    const renderMonthWeek = (week, weekIndex) => {
        const isLastWeek = weekIndex === weeks.length - 1;

        return (
            <div key={weekIndex} className={`month-week-row ${isLastWeek ? 'month-week-row-last' : ''}`}>
                <div className="month-week-cells">
                    {week.map((dayObj, dayIndex) => (
                        <div key={dayIndex} className={`month-cell ${dayIndex >= 5 ? 'month-cell-weekend' : ''}`} onClick={() => dayObj && onDayClick(dayObj)}>
                            <div className={`month-day-number ${dayObj?.isOutside ? 'month-day-outside' : ''}`}>
                                {dayObj?.dayNumber || ''}
                            </div>
                        </div>
                    ))}
                </div>

                {renderBreakpointLayer(week, weekIndex, 4, 'month-layer-desktop')}
                {renderBreakpointLayer(week, weekIndex, 3, 'month-layer-tablet')}
                {renderBreakpointLayer(week, weekIndex, 2, 'month-layer-mobile')}
            </div>
        );
    };

    const getExpandedWeekday = (date) => {
        const idx = (date.getDay() + 6) % 7;
        return dayNames[idx];
    };

    return (
        <div>
            <div className="month-weekdays">
                {dayNames.map(day => (
                    <div key={day} className="month-weekday">{day}</div>
                ))}
            </div>

            <div className="month-grid">
                {weeks.map((week, weekIndex) => renderMonthWeek(week, weekIndex))}
            </div>

            {expandedDay && (
                <div className="calendar-modal-overlay" onClick={() => setExpandedDay(null)}>
                    <div className="month-day-modal" onClick={(e) => e.stopPropagation()}>
                        <button type="button" className="month-day-modal-close" onClick={() => setExpandedDay(null)}>
                            <span className="month-day-modal-close-icon" />
                        </button>
                        <div className="month-day-modal-header">
                            <span className="month-day-modal-weekday">{getExpandedWeekday(expandedDay.fullDate)}</span>
                            <span className="month-day-modal-number">{expandedDay.dayNumber}</span>
                        </div>
                        <div className="month-day-modal-list">
                            {expandedDay.events.map(event => (
                                <div key={event.id} className="month-event month-day-modal-event" style={{ backgroundColor: event.displayColor }} onClick={(e) => { setExpandedDay(null); onEventClick(e, event); }}>
                                    <span className={getEventTypeClass(event.type)} title={event.type} />
                                    <span className="month-event-name">{event.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default MonthView;