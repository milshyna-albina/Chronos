import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../context/AuthContext.js';
import { getCalendarsWithEvents } from '../../services/calendarService.js';
import { getFetchDates } from '../../utils/calendar.js';
import ProfileHeader from '../../components/profile/ProfileHeader.jsx';
import EventForm from '../../components/event/EventForm.jsx';
import '../../styles/index.css';
import '../../styles/calendar/sidebar.css';
import '../../styles/event/event_form.css';

function CreateEventPage() {
    const { user, loading, logout } = useAuthContext();
    const navigate = useNavigate();
    const [calendars, setCalendars] = useState({ owned: [], shared: [], invitedEvents: [] });
    const [isCalendarsLoading, setIsCalendarsLoading] = useState(true);

    useEffect(() => {
        if (!loading && !user) {
            navigate('/', { replace: true });
        }
    }, [user, loading, navigate]);

    useEffect(() => {
        if (loading || !user) return;

        const { startDateStr, endDateStr } = getFetchDates('month', new Date());
        getCalendarsWithEvents(startDateStr, endDateStr)
            .then(data => setCalendars(data))
            .catch(console.error)
            .finally(() => setIsCalendarsLoading(false));
    }, [loading, user]);

    if (loading || !user || isCalendarsLoading) return null;

    return (
        <div className="calendar-page event-page-shell">
            <ProfileHeader user={user} onLogout={logout} />
            <div className="event-page-content">
                <EventForm
                    selectedDate={new Date()}
                    calendars={calendars}
                    user={user}
                    isPage
                    onSuccess={() => navigate('/calendar')}
                    onCancel={() => navigate('/calendar')}
                />
            </div>
        </div>
    );
}

export default CreateEventPage;
