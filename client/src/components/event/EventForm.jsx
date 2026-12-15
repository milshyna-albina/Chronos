import { useState, useEffect, useMemo } from 'react';
import { createEvent, updateEvent } from '../../services/eventService.js';
import { getTags } from '../../services/tagService.js';
import { CALENDAR_COLOR, CALENDAR_PRESET_COLORS } from '../../utils/colors.js';
import { MAX_SELECTED_TAGS, formatYMD, parseDateTime, getRepeatSummaryLabel } from '../../utils/event.js';
import ColorPicker from '../calendar/ColorPicker.jsx';
import RepeatModal from './RepeatModal.jsx';
import '../../styles/event/event_form.css';

function EventForm({ selectedDate, hasSelectedTime = false, eventToEdit, calendars, user, isPage = false, onSuccess, onCancel }) {
    const editableSharedCalendars = useMemo(() => (calendars?.shared || []).filter(cal => {
        const myData = cal.sharedWith?.find(m => {
            const memberId = m.user?.id;
            const currentUserId = user?.id;
            return String(memberId) === String(currentUserId);
        });
        return myData?.role === 'editor';
    }), [calendars?.shared, user?.id]);

    const ownedCalendars = useMemo(() => calendars?.owned || [], [calendars?.owned]);

    const allAvailableCalendars = useMemo(
        () => [...ownedCalendars, ...editableSharedCalendars],
        [ownedCalendars, editableSharedCalendars]
    );

    const initialCalendarId = eventToEdit ? eventToEdit.calendarId : (allAvailableCalendars.length > 0 ? allAvailableCalendars[0].id : '');
    const initialCalendarColor = eventToEdit
        ? (eventToEdit.color || CALENDAR_COLOR)
        : (allAvailableCalendars.length > 0 ? (allAvailableCalendars[0].color || CALENDAR_COLOR) : CALENDAR_COLOR);

    const [selectedCalendarId, setSelectedCalendarId] = useState(initialCalendarId);
    const [eventColor, setEventColor] = useState(initialCalendarColor);
    const [eventName, setEventName] = useState(eventToEdit?.name || '');
    const [eventDescription, setEventDescription] = useState(eventToEdit?.description || '');
    const [eventType, setEventType] = useState(eventToEdit?.type || 'arrangement');
    const [isAllDay, setIsAllDay] = useState(Boolean(eventToEdit?.isAllDay));
    const [location, setLocation] = useState(eventToEdit?.location || '');
    const [notificationChannel, setNotificationChannel] = useState(eventToEdit?.notificationChannel || 'in-app');
    const [reminderMinutesBefore, setReminderMinutesBefore] = useState(eventToEdit?.reminderMinutesBefore || 15);
    const [availableTags, setAvailableTags] = useState([]);
    const initialTags = eventToEdit?.tags ? eventToEdit.tags.map(t => typeof t === 'object' ? t.name : t) : [];
    const [selectedTags, setSelectedTags] = useState(initialTags);
    const rec = eventToEdit?.recurrence || { frequency: 'none' };
    const [frequency, setFrequency] = useState(rec.frequency || 'none');
    const [interval, setIntervalValue] = useState(rec.interval || 1);
    const [daysOfWeek, setDaysOfWeek] = useState(rec.daysOfWeek || []);
    const [endsType, setEndsType] = useState(rec.until ? 'date' : 'never');
    const [untilDate, setUntilDate] = useState(() => (rec.until ? formatYMD(new Date(rec.until)) : ''));
    const [repeatModalFrequency, setRepeatModalFrequency] = useState(null);
    const isCurrentCalendarInList = allAvailableCalendars.some(
        cal => String(cal.id) === String(selectedCalendarId)
    );
    const isRecurringEdit = Boolean(eventToEdit?.isRecurring);
    const [editScope, setEditScope] = useState('this');
    const showRecurrence = !eventToEdit?.isOverride && (!isRecurringEdit || editScope === 'all');

    useEffect(() => {
        getTags()
            .then(data => {
                const list = Array.isArray(data) ? data : (data.tags || []);
                setAvailableTags(list);
            })
            .catch(console.error);
    }, []);

    const initStart = useMemo(() => {
        if (eventToEdit) return new Date(eventToEdit.startDate);
        const base = selectedDate ? new Date(selectedDate) : new Date();
        if (!hasSelectedTime) {
            const now = new Date();
            base.setHours(now.getHours(), now.getMinutes(), 0, 0);
        }
        return base;
    }, [eventToEdit, selectedDate, hasSelectedTime]);

    const initEnd = useMemo(() => {
        if (eventToEdit) return new Date(eventToEdit.endDate);
        return new Date(initStart.getTime() + 60 * 60 * 1000);
    }, [eventToEdit, initStart]);

    const [startDateVal, setStartDateVal] = useState(() => formatYMD(initStart));
    const [endDateVal, setEndDateVal] = useState(() => formatYMD(initEnd));

    const [startTime, setStartTime] = useState(
        () => `${String(initStart.getHours()).padStart(2, '0')}:${String(initStart.getMinutes()).padStart(2, '0')}`
    );

    const [endTime, setEndTime] = useState(
        () => `${String(initEnd.getHours()).padStart(2, '0')}:${String(initEnd.getMinutes()).padStart(2, '0')}`
    );

    const [nameError, setNameError] = useState('');
    const [timeError, setTimeError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleCalendarChange = (e) => {
        const newCalId = e.target.value;
        setSelectedCalendarId(newCalId);
        if (!eventToEdit) {
            const selectedCal = allAvailableCalendars.find(
                cal => String(cal.id) === String(newCalId)
            );
            if (selectedCal) {
                setEventColor(selectedCal.color || CALENDAR_COLOR);
            }
        }
    };

    const toggleTag = (tagName) => {
        setSelectedTags(prev => {
            if (prev.includes(tagName)) {
                return prev.filter(t => t !== tagName);
            }
            if (prev.length >= MAX_SELECTED_TAGS) {
                return prev;
            }
            return [...prev, tagName];
        });
    };

    const handleTypeChange = (e) => {
        const newType = e.target.value;
        setEventType(newType);
        if (newType === 'arrangement') {
            setNotificationChannel('in-app');
        }
        else if (newType === 'task') {
            setNotificationChannel('none');
        }
        else if (newType === 'reminder') {
            setNotificationChannel('email');
        }
    };

    const handleRepeatSelectChange = (e) => {
        const val = e.target.value;
        if (val === 'none') {
            setFrequency('none');
            return;
        }
        if (val === 'customize') {
            setRepeatModalFrequency(frequency === 'none' ? 'weekly' : frequency);
            return;
        }
        setRepeatModalFrequency(val);
    };

    const handleSaveRepeatSettings = (nextRepeat) => {
        setFrequency(nextRepeat.frequency);
        setIntervalValue(nextRepeat.interval);
        setDaysOfWeek(nextRepeat.daysOfWeek);
        setEndsType(nextRepeat.endsType);
        setUntilDate(nextRepeat.untilDate);
        setRepeatModalFrequency(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setNameError('');
        setTimeError('');

        if (!eventName.trim()) {
            setNameError('Title is required.');
            return;
        }

        if (!selectedCalendarId) {
            setError('Please select a calendar');
            return;
        }

        const startDateTime = parseDateTime(startDateVal, isAllDay ? '00:00' : startTime);
        const endDateTime = parseDateTime(endDateVal, isAllDay ? '23:59' : endTime);

        if (isAllDay) {
            startDateTime.setHours(0, 0, 0, 0);
            endDateTime.setHours(23, 59, 59, 999);
        }

        if (startDateTime >= endDateTime) {
            setTimeError('End time cannot be earlier than start time');
            return;
        }
        if (showRecurrence && frequency !== 'none' && endsType === 'date' && untilDate) {
            const untilDateTime = new Date(untilDate);
            untilDateTime.setHours(23, 59, 59, 999);
            if (untilDateTime <= startDateTime) {
                setError('The repeat end date must be after the event start date.');
                return;
            }
        }

        let recurrenceData = { frequency: 'none' };

        if (showRecurrence && frequency !== 'none') {
            recurrenceData = {
                frequency,
                interval: Math.max(1, parseInt(interval, 10) || 1)
            };

            if (frequency === 'weekly' && daysOfWeek.length > 0) {
                recurrenceData.daysOfWeek = daysOfWeek;
            }

            if (endsType === 'date' && untilDate) {
                const untilDateTime = new Date(untilDate);
                untilDateTime.setHours(23, 59, 59, 999);
                recurrenceData.until = untilDateTime.toISOString();
            }
        }

        const eventData = {
            name: eventName.trim(),
            description: eventDescription.trim(),
            type: eventType,
            isAllDay,
            startDate: startDateTime.toISOString(),
            endDate: endDateTime.toISOString(),
            location: location.trim(),
            tags: selectedTags,
            color: eventColor,
            notificationChannel: notificationChannel,
            reminderMinutesBefore: eventType === 'reminder' ? 0 : parseInt(reminderMinutesBefore, 10)
        };

        if (showRecurrence) {
            eventData.recurrence = recurrenceData;
        }

        if (isRecurringEdit) {
            eventData.scope = editScope;
            if (editScope === 'this') {
                eventData.occurrenceStart = eventToEdit.occurrenceStart;
            }
        } else if (eventToEdit?.isOverride) {
            eventData.scope = 'this';
            eventData.occurrenceStart = eventToEdit.occurrenceStart;
        }

        setIsSubmitting(true);
        try {
            if (eventToEdit) {
                const targetEventId = eventToEdit.isOverride ? (eventToEdit.seriesId || eventToEdit.id) : eventToEdit.id;
                await updateEvent(selectedCalendarId, targetEventId, eventData);
            } else {
                await createEvent(selectedCalendarId, eventData);
            }
            onSuccess();
        } catch (err) {
            setError(err.response?.data?.message || 'Server error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const formContent = (
        <form className="event-form-card" onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()} noValidate>
            <h2 className="event-form-title">
                {eventToEdit ? 'Edit event' : 'Create event'}
            </h2>

            <div className="event-form-body">
                <div className="event-form-field">
                    <label className="event-form-label">Title:</label>
                    <input type="text" maxLength={200} placeholder="enter event name..." aria-label="Title" value={eventName}
                           className={`event-form-input ${nameError ? 'event-form-input-error' : ''}`}
                           onChange={(e) => {
                               setEventName(e.target.value);
                               if (nameError) setNameError('');
                               if (error) setError('');
                           }}
                    />
                    <span className="event-field-error">{nameError}</span>
                </div>

                <div className="event-datetime-grid">
                    <div className="event-form-field">
                        <label className="event-form-label">Start:</label>
                        <div className={`event-datetime-box ${timeError ? 'event-datetime-box-error' : ''}`}>
                            <input type="date" className="event-datetime-input" aria-label="Start date" value={startDateVal}
                                   onChange={(e) => {
                                       setStartDateVal(e.target.value);
                                       if (timeError) setTimeError('');
                                       if (error) setError('');
                                   }}
                            />
                            {!isAllDay && (
                                <input type="time" className="event-datetime-input" aria-label="Start time" value={startTime}
                                       onChange={(e) => {
                                           setStartTime(e.target.value);
                                           if (timeError) setTimeError('');
                                           if (error) setError('');
                                       }}
                                />
                            )}
                        </div>
                    </div>

                    <div className="event-form-field">
                        <label className="event-form-label">End:</label>
                        <div className={`event-datetime-box ${timeError ? 'event-datetime-box-error' : ''}`}>
                            <input type="date" className="event-datetime-input" aria-label="End date" value={endDateVal}
                                   onChange={(e) => {
                                       setEndDateVal(e.target.value);
                                       if (timeError) setTimeError('');
                                       if (error) setError('');
                                   }}
                            />
                            {!isAllDay && (
                                <input type="time" className="event-datetime-input" aria-label="End time" value={endTime}
                                       onChange={(e) => {
                                           setEndTime(e.target.value);
                                           if (timeError) setTimeError('');
                                           if (error) setError('');
                                       }}
                                />
                            )}
                        </div>
                    </div>
                </div>
                <span className="event-field-error event-datetime-error">{timeError}</span>

                <label className="event-allday-row">
                    <input type="checkbox" className="event-allday-checkbox" checked={isAllDay}
                           onChange={(e) => {
                               setIsAllDay(e.target.checked);
                               if (timeError) setTimeError('');
                               if (error) setError('');
                           }}
                    />
                    <span className="event-form-label">All day</span>
                </label>

                <div className="event-form-field">
                    <label className="event-form-label">Description:</label>
                    <textarea className="event-form-textarea" placeholder="enter description..." aria-label="Description"
                              value={eventDescription} onChange={(e) => setEventDescription(e.target.value)}/>
                </div>

                <div className="event-inline-row">
                    <label className="event-form-label">Type:</label>
                    <div className="event-inline-controls">
                        <select className="event-pink-select" aria-label="Event type" value={eventType} onChange={handleTypeChange}>
                            <option value="arrangement">Arrangement</option>
                            <option value="reminder">Reminder</option>
                            <option value="task">Task</option>
                        </select>
                    </div>
                </div>

                {eventType === 'arrangement' && (
                    <div className="event-form-field">
                        <label className="event-form-label">Location:</label>
                        <input type="text" className="event-form-input" placeholder="enter location..."
                               aria-label="Location" value={location} onChange={(e) => setLocation(e.target.value)}/>
                    </div>
                )}

                <div className="event-form-field">
                    <div className="event-form-label-row">
                        <label className="event-form-label">Select tag:</label>
                        {availableTags.length > 0 && (
                            <span className="event-tags-counter">
                                {selectedTags.length}/{MAX_SELECTED_TAGS}
                            </span>
                        )}
                    </div>
                    {availableTags.length === 0 ? (
                        <p className="event-empty-hint">No tags</p>
                    ) : (
                        <div className="event-tags-list">
                            {availableTags.map(tag => {
                                const isSelected = selectedTags.includes(tag.name);
                                const isDisabled = !isSelected && selectedTags.length >= MAX_SELECTED_TAGS;
                                return (
                                    <button type="button" key={tag.id} disabled={isDisabled} className={`event-tag-chip ${isSelected ? 'event-tag-chip-active' : ''}`} onClick={() => toggleTag(tag.name)}>
                                        <span className="event-tag-dot" style={{ backgroundColor: tag.color }}/>
                                        <span>{tag.name}</span>
                                        <span className="event-tag-symbol">{isSelected ? '×' : '+'}</span>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="event-form-field">
                    <label className="event-form-label">Choose color:</label>
                    <ColorPicker
                        color={eventColor}
                        presetColors={CALENDAR_PRESET_COLORS}
                        onChange={(newColor) => setEventColor(newColor)}
                    />
                </div>

                <div className="event-inline-row">
                    <label className="event-form-label">Calendar:</label>
                    <div className="event-inline-controls">
                        <select className="event-cream-select" aria-label="Calendar" value={selectedCalendarId} onChange={handleCalendarChange} disabled={Boolean(eventToEdit)}>
                            {eventToEdit && !isCurrentCalendarInList && (
                                <option value={eventToEdit.calendarId}>{eventToEdit.calendarName}</option>
                            )}
                            {ownedCalendars.map(cal => (
                                <option key={cal.id} value={cal.id}>{cal.name}</option>
                            ))}
                            {editableSharedCalendars.map(cal => (
                                <option key={cal.id} value={cal.id}>{cal.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="event-inline-row">
                    <label className="event-form-label">Notification:</label>
                    <div className="event-inline-controls">
                        <select className="event-cream-select" aria-label="Notification method" value={notificationChannel} onChange={(e) => setNotificationChannel(e.target.value)}>
                            <option value="none">None</option>
                            <option value="email">Email</option>
                            <option value="in-app">In-App</option>
                            <option value="both">Both</option>
                        </select>

                        {notificationChannel !== 'none' && eventType !== 'reminder' && (
                            <div className="event-reminder-inline">
                                <span>before</span>
                                <input type="number" min="1" className="event-minutes-input" aria-label="Reminder minutes before event"
                                       value={reminderMinutesBefore} onChange={(e) => setReminderMinutesBefore(e.target.value)}/>
                                <span>min</span>
                            </div>
                        )}
                    </div>
                </div>

                {showRecurrence && (
                    <div className="event-inline-row">
                        <label className="event-form-label">Repeat:</label>
                        <div className="event-inline-controls">
                            <select className="event-pink-select" aria-label="Repeat frequency" value={frequency} onChange={handleRepeatSelectChange}>
                                <option value="none">Don&apos;t repeat</option>
                                <option value="daily">Daily</option>
                                <option value="weekly">Weekly</option>
                                <option value="monthly">Monthly</option>
                                <option value="yearly">Yearly</option>
                                <option value="customize">Customize...</option>
                            </select>

                            {frequency !== 'none' && (
                                <button type="button" className="event-repeat-edit-btn" onClick={() => setRepeatModalFrequency(frequency)}>
                                    {getRepeatSummaryLabel(frequency, interval)}
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {isRecurringEdit && (
                    <div className="event-inline-row">
                        <label className="event-form-label">Edit:</label>
                        <div className="event-scope-options">
                            <label className="event-radio-label" onClick={() => setEditScope('this')}>
                                <span className="event-radio-circle">
                                    {editScope === 'this' && <span className="event-radio-dot" />}
                                </span>
                                <span>Only this event</span>
                            </label>

                            <label className="event-radio-label" onClick={() => setEditScope('all')}>
                                <span className="event-radio-circle">
                                    {editScope === 'all' && <span className="event-radio-dot" />}
                                </span>
                                <span>All events in series</span>
                            </label>
                        </div>
                    </div>
                )}
            </div>

            <p className="event-form-error">{error}</p>

            <div className="event-form-actions">
                <button type="submit" className="event-form-submit" disabled={isSubmitting}>
                    <span className="event-form-submit-icon"></span>
                    <span>{eventToEdit ? 'Save' : 'Create'}</span>
                </button>

                <button type="button" className="event-form-cancel" onClick={onCancel}>
                    <span className="event-form-cancel-icon"></span>
                    <span>Cancel</span>
                </button>
            </div>
        </form>
    );

    return (
        <div>
            {isPage ? (
                <main>{formContent}</main>
            ) : (
                <div className="event-modal-overlay" onClick={onCancel}>
                    {formContent}
                </div>
            )}

            {repeatModalFrequency && (
                <RepeatModal
                    initialFrequency={repeatModalFrequency}
                    initialInterval={interval}
                    initialDaysOfWeek={daysOfWeek}
                    initialEndsType={endsType}
                    initialUntilDate={untilDate}
                    startDateVal={startDateVal}
                    onSave={handleSaveRepeatSettings}
                    onClose={() => setRepeatModalFrequency(null)}
                />
            )}
        </div>
    );
}

export default EventForm;