import { useNotificationContext } from '../../context/NotificationContext.js';
import { formatDateTime } from '../../utils/event.js';
import '../../styles/calendar/notification.css';

function NotificationContainer() {
    const { notifications, removeNotification, clearNotifications } = useNotificationContext();
    if (notifications.length === 0) {
        return null;
    }

    return (
        <div className="notification-container">
            {notifications.length > 1 && (
                <div className="notification-header">
                    <button type="button" className="notification-clear-btn" onClick={clearNotifications}>Clear all</button>
                </div>
            )}

            {notifications.map((item) => (
                <div key={item.id} className="notification-toast">
                    <span className="notification-icon" />
                    <div className="notification-content">
                        <p className="notification-message">{item.message}</p>
                        {item.event?.startDate && (
                            <p className="notification-time">{formatDateTime(item.event.startDate)}</p>
                        )}
                    </div>
                    <button type="button" className="notification-close-btn" title="Close" onClick={() => removeNotification(item.id)}>
                        <span className="notification-close-icon" />
                    </button>
                </div>
            ))}
        </div>
    );
}

export default NotificationContainer;