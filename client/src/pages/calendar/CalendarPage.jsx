import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../context/AuthContext.js';
import CalendarGrid from '../../components/calendar/CalendarGrid.jsx';
import TagForm from '../../components/tag/TagForm.jsx';
import '../../styles/calendar/header_calendar.css';

function CalendarPage() {
    const { logout, user } = useAuthContext();
    const navigate = useNavigate();
    const [showTagForm, setShowTagForm] = useState(false);
    const [searchedEvent, setSearchedEvent] = useState(null);

    return (
        <div className="calendar-page">
            <CalendarGrid
                searchedEvent={searchedEvent}
                onSelectEvent={(event) => setSearchedEvent({ data: event, key: Date.now() })}
                onViewProfile={() => user?.id && navigate(`/users/${user.id}`)}
                onProfileClick={() => navigate('/profile')}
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