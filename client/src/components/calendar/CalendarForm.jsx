import { useState } from 'react';
import { CALENDAR_COLOR, PRESET_COLORS } from '../../utils/colors.js';
import { validateCalendarForm } from '../../utils/validation.js';
import '../../styles/calendar/calendar_form.css';

const INITIAL_ERRORS = {
    name: '',
    description: '',
    color: '',
    general: ''
};

function CalendarForm({ calendar, onSubmit, onCancel }) {
    const [name, setName] = useState(calendar?.name || '');
    const [description, setDescription] = useState(calendar?.description || '');
    const [color, setColor] = useState(calendar?.color || CALENDAR_COLOR);
    const [errors, setErrors] = useState(INITIAL_ERRORS);

    const isPresetSelected = PRESET_COLORS.some(
        preset => preset.toLowerCase() === color.toLowerCase()
    );

    const handleSubmit = async (e) => {
        e.preventDefault();
        const { errors: validationErrors, isValid } = validateCalendarForm(name, description, color);
        setErrors(validationErrors);
        if (!isValid) return;

        try {
            await onSubmit({
                ...(calendar ? { id: calendar.id } : {}),
                name: name.trim(),
                description: description.trim(),
                color
            });
        } catch (err) {
            const rawMessage = err.response?.data?.message;
            const message = typeof rawMessage === 'string' ? rawMessage : 'Failed to save calendar.';
            const lower = message.toLowerCase();

            if (lower.includes('name')) {
                setErrors({ ...INITIAL_ERRORS, name: message });
            } else if (lower.includes('description')) {
                setErrors({ ...INITIAL_ERRORS, description: message });
            } else if (lower.includes('color')) {
                setErrors({ ...INITIAL_ERRORS, color: message });
            } else {
                setErrors({ ...INITIAL_ERRORS, general: message });
            }
        }
    };

    return (
        <div className="calendar-modal-overlay">
            <form className="calendar-form-card" onSubmit={handleSubmit} noValidate>
                <h2 className="calendar-form-title">
                    {calendar ? 'Edit calendar' : 'Create calendar'}
                </h2>

                <div className="calendar-form-field">
                    <label className="calendar-form-label">Calendar name:</label>
                    <input
                        type="text"
                        maxLength={50}
                        className={`calendar-form-input ${errors.name ? 'calendar-form-input-error' : ''}`}
                        placeholder="enter calendar name..."
                        value={name}
                        onChange={(e) => {
                            setName(e.target.value);
                            if (errors.name || errors.general) {
                                setErrors({ ...errors, name: '', general: '' });
                            }
                        }}
                    />
                    <span className="calendar-field-error">{errors.name}</span>
                </div>

                <div className="calendar-form-field">
                    <label className="calendar-form-label">Description:</label>
                    <textarea
                        className={`calendar-form-textarea ${errors.description ? 'calendar-form-textarea-error' : ''}`}
                        placeholder="enter description..."
                        value={description}
                        onChange={(e) => {
                            setDescription(e.target.value);
                            if (errors.description || errors.general) {
                                setErrors({ ...errors, description: '', general: '' });
                            }
                        }}
                    />
                    <span className="calendar-field-error">{errors.description}</span>
                </div>

                <div className="calendar-form-field">
                    <label className="calendar-form-label">
                        {calendar ? 'Choose color for the calendar:' : 'Choose color for the new calendar:'}
                    </label>
                    <div className="calendar-color-picker">
                        {PRESET_COLORS.map((preset) => {
                            const isSelected = preset.toLowerCase() === color.toLowerCase();
                            return (
                                <button key={preset} type="button" style={{ backgroundColor: preset }}
                                    className={`calendar-color-swatch ${isSelected ? 'calendar-color-swatch-active' : ''}`}
                                    onClick={() => {
                                        setColor(preset);
                                        if (errors.color) setErrors({ ...errors, color: '' });
                                    }}>
                                    {isSelected && <span className="calendar-color-check"></span>}
                                </button>
                            );
                        })}

                        <label className={`calendar-color-swatch calendar-color-custom ${!isPresetSelected ? 'calendar-color-swatch-active' : ''}`}
                            style={!isPresetSelected ? { background: color } : undefined}>
                            <input type="color" className="calendar-color-custom-input" value={color}
                                onChange={(e) => {
                                    setColor(e.target.value);
                                    if (errors.color) setErrors({ ...errors, color: '' });
                                }}
                            />
                            {!isPresetSelected ? (
                                <span className="calendar-color-check"></span>
                            ) : (
                                <span className="calendar-color-plus">+</span>
                            )}
                        </label>
                    </div>
                    <span className="calendar-field-error">{errors.color}</span>
                </div>

                <p className="calendar-form-error">{errors.general}</p>

                <div className="calendar-form-actions">
                    <button type="submit" className="calendar-form-submit">
                        <span className="calendar-form-submit-icon"></span>
                        <span>Save changes</span>
                    </button>

                    <button type="button" className="calendar-form-cancel" onClick={onCancel}>
                        <span className="calendar-form-cancel-icon"></span>
                        <span>Cancel</span>
                    </button>
                </div>
            </form>
        </div>
    );
}

export default CalendarForm;