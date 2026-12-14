import { useEffect, useRef, useState } from 'react';
import DayEventsModal from '../DayEventsModal.jsx';
import '../../../styles/calendar/views/week.css';

function WeekView({ currentWeekDays, dayNames, getEventsForDay, onDayClick, onEventClick }) {
    const [expandedDay, setExpandedDay] = useState(null);
    const [now, setNow] = useState(() => new Date());
    const scrollContainerRef = useRef(null);

    useEffect(() => {
        const interval = setInterval(() => {
            setNow(new Date());
        }, 60000);

        return () => clearInterval(interval);
    }, []);

    const isSameDay = (dateA, dateB) => (
        dateA.getFullYear() === dateB.getFullYear() &&
        dateA.getMonth() === dateB.getMonth() &&
        dateA.getDate() === dateB.getDate()
    );

    const getDayBounds = (date) => {
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(dayStart);
        dayEnd.setDate(dayEnd.getDate() + 1);
        return { dayStart, dayEnd };
    };

    useEffect(() => {
        const container = scrollContainerRef.current;
        if (!container) return;

        const frameId = requestAnimationFrame(() => {
            const currentTime = new Date();
            const hasTodayInWeek = currentWeekDays.some(
                dayObj => dayObj?.fullDate && isSameDay(dayObj.fullDate, currentTime)
            );

            if (!hasTodayInWeek) {
                container.scrollTop = 0;
                return;
            }

            const targetMinutes = Math.max(0, currentTime.getHours() * 60 + currentTime.getMinutes() - 90);
            const scrollRatio = targetMinutes / 1440;
            container.scrollTop = container.scrollHeight * scrollRatio;
        });

        return () => cancelAnimationFrame(frameId);
    }, [currentWeekDays]);

    const getEventTypeClass = (type) => {
        const normalized = String(type).toLowerCase();
        return `event-type-icon event-type-icon-${normalized}`;
    };

    const formatEventTime = (startDateStr, endDateStr) => {
        const start = new Date(startDateStr);
        const end = new Date(endDateStr);
        const formatTime = (date) => {
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            return `${hours}:${minutes}`;
        };
        return `${formatTime(start)} - ${formatTime(end)}`;
    };

    const isAllDayOrMultiDay = (event) => {
        if (event.isHoliday || event.isAllDay) return true;

        const start = new Date(event.startDate);
        const end = new Date(event.endDate);

        if (start.toDateString() !== end.toDateString()) {
            return true;
        }

        const durationMinutes = (end - start) / 60000;
        return durationMinutes >= 23 * 60 + 50;
    };

    const handleSlotClick = (e, dayObj, hour) => {
        e.stopPropagation();
        const rect = e.currentTarget.getBoundingClientRect();
        const isSecondHalf = (e.clientY - rect.top) > rect.height / 2;
        const clickedDate = new Date(
            dayObj.fullDate.getFullYear(),
            dayObj.fullDate.getMonth(),
            dayObj.fullDate.getDate(),
            hour,
            isSecondHalf ? 30 : 0
        );

        onDayClick({
            ...dayObj,
            fullDate: clickedDate,
            hasTime: true
        });
    };

    const handleMoreClick = (e, dayObj, events) => {
        e.stopPropagation();
        setExpandedDay({
            fullDate: dayObj.fullDate,
            dayNumber: dayObj.dayNumber,
            events
        });
    };

    const buildAllDayLayer = (maxSlots) => {
        const weekEventsMap = new Map();

        currentWeekDays.forEach((dayObj) => {
            const events = getEventsForDay(dayObj.fullDate).filter(isAllDayOrMultiDay);

            events.forEach(event => {
                if (weekEventsMap.has(event.id)) return;

                const eventStart = new Date(event.startDate);
                const eventEnd = new Date(event.endDate);
                const columns = [];

                currentWeekDays.forEach((day, index) => {
                    const { dayStart, dayEnd } = getDayBounds(day.fullDate);

                    if (eventStart < dayEnd && eventEnd >= dayStart) {
                        columns.push(index);
                    }
                });

                if (columns.length === 0) return;

                weekEventsMap.set(event.id, {
                    ...event,
                    startColumn: columns[0],
                    endColumn: columns[columns.length - 1] + 1
                });
            });
        });

        const sortedEvents = Array.from(weekEventsMap.values()).sort((a, b) => {
            if (a.startColumn !== b.startColumn) return a.startColumn - b.startColumn;
            return (b.endColumn - b.startColumn) - (a.endColumn - a.startColumn);
        });

        const dayAllEvents = currentWeekDays.map(dayObj =>
            getEventsForDay(dayObj.fullDate).filter(isAllDayOrMultiDay)
        );
        const dayHasMore = dayAllEvents.map(events => events.length > maxSlots);
        const dayMaxSlot = dayHasMore.map(hasMore => (hasMore ? maxSlots - 1 : maxSlots));

        const visibleBars = [];
        const occupiedSlots = Array.from({ length: 7 }, () => new Set());

        const findFirstFreeSlot = (col) => {
            for (let s = 0; s < dayMaxSlot[col]; s++) {
                if (!occupiedSlots[col].has(s)) return s;
            }
            return -1;
        };

        sortedEvents.forEach(event => {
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
                    startSlot < dayMaxSlot[segEnd] &&
                    !occupiedSlots[segEnd].has(startSlot)
                    ) {
                    segEnd++;
                }

                for (let c = col; c < segEnd; c++) {
                    occupiedSlots[c].add(startSlot);
                }

                visibleBars.push({
                    ...event,
                    segKey: `${event.id}-${col}`,
                    slot: startSlot,
                    startCol: col,
                    span: segEnd - col
                });

                col = segEnd;
            }
        });

        const moreButtons = [];
        let maxUsedRow = 0;

        visibleBars.forEach(bar => {
            maxUsedRow = Math.max(maxUsedRow, bar.slot + 1);
        });

        currentWeekDays.forEach((dayObj, colIndex) => {
            if (!dayHasMore[colIndex]) return;

            const hiddenCount = dayAllEvents[colIndex].length - occupiedSlots[colIndex].size;
            const slot = maxSlots - 1;
            maxUsedRow = Math.max(maxUsedRow, slot + 1);

            moreButtons.push({
                dayObj,
                col: colIndex,
                slot,
                hiddenCount,
                allEvents: dayAllEvents[colIndex]
            });
        });

        return { visibleBars, moreButtons, rowCount: maxUsedRow };
    };

    const layoutTimedEvents = (dayObj) => {
        const { dayStart, dayEnd } = getDayBounds(dayObj.fullDate);

        const timedEvents = getEventsForDay(dayObj.fullDate)
            .filter(event => !isAllDayOrMultiDay(event))
            .map(event => {
                const eventStart = new Date(event.startDate);
                const eventEnd = new Date(event.endDate);
                const actualStart = eventStart < dayStart ? dayStart : eventStart;
                const actualEnd = eventEnd > dayEnd ? dayEnd : eventEnd;
                const startMinutes = actualStart.getHours() * 60 + actualStart.getMinutes();
                const rawDuration = (actualEnd - actualStart) / 60000;
                const visualDuration = Math.max(rawDuration, 25);

                return {
                    ...event,
                    startMinutes,
                    endMinutes: startMinutes + visualDuration,
                    rawDuration
                };
            })
            .filter(event => event.rawDuration > 0)
            .sort((a, b) => {
                if (a.startMinutes !== b.startMinutes) return a.startMinutes - b.startMinutes;
                return b.endMinutes - a.endMinutes;
            });

        const clusters = [];
        let currentCluster = [];
        let clusterEnd = -1;

        timedEvents.forEach(event => {
            if (currentCluster.length === 0 || event.startMinutes < clusterEnd) {
                currentCluster.push(event);
                clusterEnd = Math.max(clusterEnd, event.endMinutes);
            } else {
                clusters.push(currentCluster);
                currentCluster = [event];
                clusterEnd = event.endMinutes;
            }
        });

        if (currentCluster.length > 0) {
            clusters.push(currentCluster);
        }

        const positioned = [];

        clusters.forEach(cluster => {
            const columns = [];

            cluster.forEach(event => {
                let colIndex = 0;
                while (columns[colIndex] && columns[colIndex][columns[colIndex].length - 1].endMinutes > event.startMinutes) {
                    colIndex++;
                }
                if (!columns[colIndex]) {
                    columns[colIndex] = [];
                }
                columns[colIndex].push(event);
                event.col = colIndex;
            });

            const totalCols = columns.length;

            cluster.forEach(event => {
                if (totalCols === 1) {
                    positioned.push({
                        ...event,
                        leftPercent: 0,
                        widthPercent: 100,
                        zIndex: 1
                    });
                    return;
                }

                const step = Math.min(22, 60 / (totalCols - 1));
                const leftPercent = event.col * step;
                const widthPercent = 100 - leftPercent;

                positioned.push({
                    ...event,
                    leftPercent,
                    widthPercent,
                    zIndex: Math.min(event.col + 1, 20)
                });
            });
        });

        return positioned;
    };

    const allDay = buildAllDayLayer(2);
    const hasAnyAllDay = allDay.rowCount > 0;
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const nowTopPercent = (nowMinutes / 1440) * 100;

    return (
        <div className="week-calendar">
            <div className="week-header">
                <div className="week-header-corner"></div>

                {currentWeekDays.map((dayObj, index) => {
                    const isToday = dayObj?.fullDate && isSameDay(dayObj.fullDate, now);

                    return (
                        <div key={index} className={`week-header-day ${isToday ? 'week-header-day-today' : ''}`} onClick={() => onDayClick(dayObj)}>
                            <div className="week-header-day-name">{dayNames[index]}</div>
                            <div className="week-header-day-number">{dayObj.dayNumber}</div>
                        </div>
                    );
                })}
            </div>

            {hasAnyAllDay && (
                <div className="week-all-day">
                    <div className="week-all-day-label">All day</div>

                    <div className="week-all-day-grid">
                        <div className="week-all-day-bg">
                            {currentWeekDays.map((dayObj, index) => (
                                <div key={index} className={`week-all-day-col ${index >= 5 ? 'week-all-day-col-weekend' : ''}`} onClick={() => onDayClick(dayObj)} />
                            ))}
                        </div>

                        <div className="week-all-day-events" style={{ gridTemplateRows: `repeat(${allDay.rowCount}, var(--all-day-slot-height))` }}>
                            {allDay.visibleBars.map(bar => (
                                <div key={`all-day-${bar.segKey}`} className="week-all-day-event"
                                     style={{
                                         backgroundColor: bar.displayColor,
                                         gridColumn: `${bar.startCol + 1} / span ${bar.span}`,
                                         gridRow: bar.slot + 1
                                     }}
                                     onClick={(e) => { e.stopPropagation(); onEventClick(e, bar); }}
                                >
                                    <span className={getEventTypeClass(bar.type)} title={bar.type} />
                                    <span className="week-event-title-text">{bar.name}</span>
                                </div>
                            ))}

                            {allDay.moreButtons.map(more => (
                                <button key={`all-day-more-${more.col}`} type="button" className="week-all-day-more"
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
                    </div>
                </div>
            )}

            <div className="week-scroll-area" ref={scrollContainerRef}>
                <div className="week-body">
                    <div className="time-column">
                        {Array.from({ length: 24 }, (_, hour) => (
                            <div className="time-slot" key={hour}>
                                {String(hour).padStart(2, '0')}:00
                            </div>
                        ))}
                    </div>

                    {currentWeekDays.map((dayObj, index) => {
                        const positionedEvents = layoutTimedEvents(dayObj);
                        const isToday = dayObj?.fullDate && isSameDay(dayObj.fullDate, now);

                        return (
                            <div className={`week-day-column ${index >= 5 ? 'week-day-column-weekend' : ''}`} key={index} onClick={() => onDayClick(dayObj)}>
                                {Array.from({ length: 24 }, (_, hour) => (
                                    <div className="hour-slot" key={hour} onClick={(e) => handleSlotClick(e, dayObj, hour)}></div>
                                ))}

                                {isToday && (
                                    <div className="week-current-time-line" style={{ top: `${nowTopPercent}%` }}>
                                        <span className="week-current-time-dot" />
                                    </div>
                                )}

                                {positionedEvents.map(event => {
                                    const topPercent = (event.startMinutes / 1440) * 100;
                                    const heightPercent = (event.rawDuration / 1440) * 100;
                                    const isCompact = event.rawDuration <= 40;

                                    return (
                                        <div className={`week-event ${isCompact ? 'week-event-compact' : ''}`} key={event.id}
                                             style={{
                                                 top: `${topPercent}%`,
                                                 height: `calc(${heightPercent}% - 2px)`,
                                                 left: `calc(${event.leftPercent}% + 2px)`,
                                                 width: `calc(${event.widthPercent}% - 4px)`,
                                                 zIndex: event.zIndex,
                                                 backgroundColor: event.displayColor
                                             }}
                                             onClick={(e) => { e.stopPropagation(); onEventClick(e, event); }}
                                        >
                                            <div className="week-event-title">
                                                <span className={getEventTypeClass(event.type)} title={event.type} />
                                                <span className="week-event-title-text">{event.name}</span>
                                            </div>
                                            {!isCompact && (
                                                <div className="week-event-time">
                                                    {formatEventTime(event.startDate, event.endDate)}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        );
                    })}
                </div>
            </div>

            <DayEventsModal
                dayData={expandedDay}
                dayNames={dayNames}
                onClose={() => setExpandedDay(null)}
                onEventClick={onEventClick}
                onCreateClick={onDayClick}
            />
        </div>
    );
}

export default WeekView;