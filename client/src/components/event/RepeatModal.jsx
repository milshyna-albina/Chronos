import { useState } from 'react';
import { WEEK_DAYS } from '../../utils/event.js';

function RepeatModal({ initialFrequency, initialInterval, initialDaysOfWeek, initialEndsType, initialUntilDate, startDateVal, onSave, onClose }) {
    const [frequency, setFrequency] = useState(initialFrequency || 'weekly');
    const [interval, setIntervalValue] = useState(initialInterval || 1);
    const [daysOfWeek, setDaysOfWeek] = useState(() => {
        if ((initialFrequency || 'weekly') === 'weekly' && initialDaysOfWeek.length === 0 && startDateVal) {
            const [y, m, d] = startDateVal.split('-').map(Number);
            const startDay = new Date(y, m - 1, d).getDay();
            return Number.isNaN(startDay) ? [] : [startDay];
        }
        return initialDaysOfWeek;
    });
    const [endsType, setEndsType] = useState(initialEndsType || 'never');
    const [untilDate, setUntilDate] = useState(initialUntilDate || '');
    const [repeatError, setRepeatError] = useState('');

    const toggleDayOfWeek = (day) => {
        setDaysOfWeek(prev =>
            prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
        );
    };

    const handleSave = () => {
        if (endsType === 'date' && !untilDate) {
            setRepeatError('Please select an end date.');
            return;
        }
        setRepeatError('');
        onSave({
            frequency,
            interval,
            daysOfWeek,
            endsType,
            untilDate
        });
    };

    return (
        <div className="event-repeat-overlay" onClick={onClose}>
            <div className="repeat-modal-card" onClick={(e) => e.stopPropagation()}>
                <h3 className="repeat-modal-title">Customize repeat</h3>

                <div className="repeat-every-row">
                    <span className="repeat-section-label">Repeat every</span>

                    <div className="repeat-interval-box">
                        <input type="number" min="1" className="repeat-interval-input" value={interval} onChange={(e) => setIntervalValue(e.target.value)}/>
                        <div className="repeat-steppers">
                            <button type="button" className="repeat-step-btn" onClick={() => setIntervalValue(prev => (parseInt(prev, 10) || 1) + 1)}>
                                <span className="repeat-step-icon repeat-step-up" />
                            </button>
                            <button type="button" className="repeat-step-btn" onClick={() => setIntervalValue(prev => Math.max(1, (parseInt(prev, 10) || 1) - 1))}>
                                <span className="repeat-step-icon repeat-step-down" />
                            </button>
                        </div>
                    </div>

                    <select className="repeat-unit-select" value={frequency} onChange={(e) => setFrequency(e.target.value)}>
                        <option value="daily">day</option>
                        <option value="weekly">week</option>
                        <option value="monthly">month</option>
                        <option value="yearly">year</option>
                    </select>
                </div>

                {frequency === 'weekly' && (
                    <div className="repeat-days-section">
                        <span className="repeat-section-label">On these days:</span>
                        <div className="repeat-days-row">
                            {WEEK_DAYS.map(day => {
                                const isActive = daysOfWeek.includes(day.value);
                                return (
                                    <button type="button" key={day.value} className={`repeat-day-btn ${isActive ? 'repeat-day-btn-active' : ''}`} onClick={() => toggleDayOfWeek(day.value)}>
                                        {day.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                <div className="repeat-end-section">
                    <span className="repeat-section-label">End:</span>

                    <div className="repeat-end-row">
                        <label className="event-radio-label" onClick={() => { setEndsType('never'); setRepeatError('');}}>
                            <span className="event-radio-circle">
                                {endsType === 'never' && <span className="event-radio-dot" />}
                            </span>
                            <span>Never</span>
                        </label>
                    </div>

                    <div className="repeat-end-row">
                        <label className="event-radio-label" onClick={() => setEndsType('date')}>
                            <span className="event-radio-circle">
                                {endsType === 'date' && <span className="event-radio-dot" />}
                            </span>
                            <span>Date</span>
                        </label>

                        {endsType === 'date' && (
                            <input type="date" className="repeat-until-input" value={untilDate}
                                   onChange={(e) => {
                                       setUntilDate(e.target.value);
                                       if (repeatError) setRepeatError('');
                                   }}
                            />
                        )}
                    </div>
                </div>

                {repeatError && <p className="event-form-error">{repeatError}</p>}

                <div className="event-form-actions">
                    <button type="button" className="event-form-submit" onClick={handleSave}>
                        <span className="event-form-submit-icon"></span>
                        <span>Save</span>
                    </button>

                    <button type="button" className="event-form-cancel" onClick={onClose}>
                        <span className="event-form-cancel-icon"></span>
                        <span>Cancel</span>
                    </button>
                </div>
            </div>
        </div>
    );
}

export default RepeatModal;