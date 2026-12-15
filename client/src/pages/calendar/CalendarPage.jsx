import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../context/AuthContext.js';
import CalendarGrid from '../../components/calendar/CalendarGrid.jsx';
import TagForm from '../../components/tag/TagForm.jsx';
import '../../styles/calendar/header_calendar.css';

function CalendarPage() {
    const { user, loading, logout } = useAuthContext();
    const navigate = useNavigate();
    const [showTagForm, setShowTagForm] = useState(false);
    const [searchedEvent, setSearchedEvent] = useState(null);

    useEffect(() => {
        if (!loading && !user) {
            navigate('/', { replace: true });
        }
    }, [user, loading, navigate]);

    if (loading || !user) {
        return null;
    }

    return (
        <div className="calendar-page">
            <CalendarGrid
                searchedEvent={searchedEvent}
                onSelectEvent={(event) => setSearchedEvent({ data: event, key: Date.now() })}
                onViewProfile={() => navigate('/profile')}
                onProfileClick={() => navigate('/profile/edit')}
                onLogout={logout}
                onOpenTagForm={() => setShowTagForm(true)}
            />

            {showTagForm && (
                <TagForm onClose={() => setShowTagForm(false)} />
            )}
        </div>
    );
}

export default CalendarPage;