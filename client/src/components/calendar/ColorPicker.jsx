import { CALENDAR_PRESET_COLORS } from '../../utils/colors.js';

function ColorPicker({ color, presetColors = CALENDAR_PRESET_COLORS, onChange }) {
    const isPresetSelected = presetColors.some(
        preset => preset.toLowerCase() === color.toLowerCase()
    );

    return (
        <div className="calendar-color-picker">
            {presetColors.map((preset) => {
                const isSelected = preset.toLowerCase() === color.toLowerCase();
                return (
                    <button key={preset} type="button" style={{ backgroundColor: preset }} onClick={() => onChange(preset)}
                            aria-label={`Select color ${preset}`} className={`calendar-color-swatch ${isSelected ? 'calendar-color-swatch-active' : ''}`}>
                        {isSelected && <span className="calendar-color-check"></span>}
                    </button>
                );
            })}

            <label className={`calendar-color-swatch calendar-color-custom ${!isPresetSelected ? 'calendar-color-swatch-active' : ''}`}
                   style={!isPresetSelected ? { background: color } : undefined}>
                <input type="color" className="calendar-color-custom-input" aria-label="Custom color" value={color} onChange={(e) => onChange(e.target.value)} />
                {!isPresetSelected ? (
                    <span className="calendar-color-check"></span>
                ) : (
                    <span className="calendar-color-plus">+</span>
                )}
            </label>
        </div>
    );
}

export default ColorPicker;