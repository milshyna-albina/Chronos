import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../context/AuthContext.js';
import CalendarGrid from '../../components/calendar/CalendarGrid.jsx';
import TagForm from '../../components/tag/TagForm.jsx';
import '../../styles/header.css';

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
            />
            <br/>
            {showTagForm ? (
                <TagForm onClose={() => setShowTagForm(false)} />
            ) : (
                <button onClick={() => setShowTagForm(true)}>Tags</button>
            )}
        </div>
    );
}

export default CalendarPage;