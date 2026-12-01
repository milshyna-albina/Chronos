import { getAvatarUrl } from '../../utils/avatar.js';
import '../../styles/calendar/calendar_details.css';

function CalendarDetails({ calendar, onClose }) {
    if (!calendar) return null;
    const formatDate = (date) => {
        if (!date) return 'Not available';
        return new Date(date).toLocaleDateString();
    };

    const ownerObj = (calendar.owner && typeof calendar.owner === 'object') ? calendar.owner : null;
    const ownerName = ownerObj?.login || ownerObj?.email || calendar.owner || 'Unknown';
    const ownerEmail = ownerObj?.email || '';

    return (
        <div className="calendar-modal-overlay" onClick={onClose}>
            <div className="calendar-details-card" onClick={(e) => e.stopPropagation()}>
                <h2 className="calendar-details-title">Calendar details</h2>

                <div className="calendar-details-list">
                    <div className="calendar-details-item">
                        <span className="calendar-details-label">Name</span>
                        <span className="calendar-details-value">{calendar.name}</span>
                    </div>

                    <div className="calendar-details-item">
                        <span className="calendar-details-label">Description</span>
                        <span className="calendar-details-value calendar-details-description">
                            {calendar.description || 'No description'}
                        </span>
                    </div>

                    <div className="calendar-details-item">
                        <span className="calendar-details-label">Color</span>
                        <span
                            className="calendar-details-color-swatch"
                            style={{ backgroundColor: calendar.color }}
                        />
                    </div>

                    <div className="calendar-details-item">
                        <span className="calendar-details-label">Created</span>
                        <span className="calendar-details-value">{formatDate(calendar.createdAt)}</span>
                    </div>

                    <div className="calendar-details-item">
                        <span className="calendar-details-label">Owner</span>
                        <div className="calendar-details-person">
                            <img className="avatar calendar-details-avatar" src={getAvatarUrl(ownerObj?.avatarPath || null)} alt="" />
                            <div className="calendar-details-person-info">
                                <span className="calendar-details-person-name">{ownerName}</span>
                                {ownerEmail && (
                                    <span className="calendar-details-person-email">{ownerEmail}</span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="calendar-details-footer">
                    <button type="button" className="calendar-details-close" onClick={onClose}>
                        <span className="calendar-details-close-icon"></span>
                        <span>Close</span>
                    </button>
                </div>
            </div>
        </div>
    );
}

export default CalendarDetails;