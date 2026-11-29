import { useState } from 'react';
import { TAG_COLOR, TAG_PRESET_COLORS } from '../../utils/colors.js';
import { validateTagForm } from '../../utils/validation.js';
import ColorPicker from '../calendar/ColorPicker.jsx';
import '../../styles/calendar/modal_form.css';

const INITIAL_ERRORS = {
    name: '',
    color: '',
    general: ''
};

function TagForm({ tag, onSubmit, onCancel }) {
    const [name, setName] = useState(tag?.name || '');
    const [color, setColor] = useState(tag?.color || TAG_COLOR);
    const [errors, setErrors] = useState(INITIAL_ERRORS);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const { errors: validationErrors, isValid } = validateTagForm(name, color);
        setErrors(validationErrors);
        if (!isValid) return;
        try {
            await onSubmit({
                ...(tag ? { id: tag.id } : {}),
                name: name.trim(),
                color
            });
        } catch (err) {
            const rawMessage = err.response?.data?.message;
            const message = typeof rawMessage === 'string' ? rawMessage : (err.message || 'Failed to save category.');

            const lower = message.toLowerCase();

            if (lower.includes('name') || lower.includes('exists')) {
                setErrors({ ...INITIAL_ERRORS, name: message });
            } else if (lower.includes('color')) {
                setErrors({ ...INITIAL_ERRORS, color: message });
            } else {
                setErrors({ ...INITIAL_ERRORS, general: message });
            }
        }
    };

    return (
        <div className="calendar-modal-overlay">
            <form className="calendar-form-card calendar-form-card-compact" onSubmit={handleSubmit} noValidate>
                <h2 className="calendar-form-title">
                    {tag ? 'Edit category' : 'Create category'}
                </h2>

                <div className="calendar-form-field">
                    <label className="calendar-form-label">Category name:</label>
                    <input type="text" maxLength={50} value={name}
                        className={`calendar-form-input ${errors.name ? 'calendar-form-input-error' : ''}`}
                        placeholder="enter category name..."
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
                    <label className="calendar-form-label">Choose category color:</label>
                    <ColorPicker
                        color={color}
                        presetColors={TAG_PRESET_COLORS}
                        onChange={(newColor) => {
                            setColor(newColor);
                            if (errors.color) {
                                setErrors({ ...errors, color: '' });
                            }
                        }}
                    />
                    <span className="calendar-field-error">{errors.color}</span>
                </div>

                <p className="calendar-form-error">{errors.general}</p>

                <div className="calendar-form-actions">
                    <button type="submit" className="calendar-form-submit">
                        <span className="calendar-form-submit-icon"></span>
                        <span>Save changes</span>
                    </button>

                    <button className="calendar-form-cancel" onClick={onCancel}>
                        <span className="calendar-form-cancel-icon"></span>
                        <span>Cancel</span>
                    </button>
                </div>
            </form>
        </div>
    );
}

export default TagForm;