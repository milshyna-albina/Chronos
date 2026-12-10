import { useEffect, useState, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { joinCalendarViaLink } from '../../services/calendarService.js';
import { joinEventViaLink } from '../../services/eventService.js';
import { useAuthContext } from '../../context/AuthContext.js';
import ProfileHeader from '../../components/profile/ProfileHeader.jsx';
import '../../styles/calendar/join_calendar.css';

function JoinLinkPage({ type }) {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const navigate = useNavigate();
    const { user, loading, logout } = useAuthContext();

    const [status, setStatus] = useState('loading');
    const [itemName, setItemName] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    const requestSent = useRef(false);

    useEffect(() => {
        if (loading) return;

        if (!user) {
            navigate('/login');
            return;
        }

        if (!token) {
            setStatus('error');
            setErrorMessage('Invalid invitation link.');
            return;
        }

        if (requestSent.current) return;
        requestSent.current = true;

        const joinFunction = type === 'event'
            ? joinEventViaLink
            : joinCalendarViaLink;

        joinFunction(token)
            .then((res) => {
                const name = type === 'event'
                    ? res.eventName
                    : res.calendarName;

                setItemName(name);
                setStatus('success');
            })
            .catch((err) => {
                setErrorMessage(
                    err.response?.data?.message || 'Failed to join. Please try again.'
                );
                setStatus('error');
            });
    }, [token, navigate, user, loading, type]);

    if (loading || !user) return null;

    return (
        <div className="join-link-page">
            <ProfileHeader user={user} onLogout={logout} />

            <main className="join-link-main">
                <div className="join-link-card">

                    <div className="join-link-bow"></div>

                    <div className="join-link-content">

                        <div className="join-link-bunny"></div>

                        <div className="join-link-message">

                            {status === 'loading' && (
                                <h2 className="join-link-title">
                                    Joining your {type === 'event' ? 'event' : 'calendar'}...
                                </h2>
                            )}

                            {status === 'success' && (
                                <>
                                    <h2 className="join-link-title">
                                        You have successfully joined the
                                        {' '}{type === 'event' ? 'event' : 'calendar'}
                                    </h2>

                                    <p className="join-link-name">
                                        "{itemName}"
                                    </p>
                                </>
                            )}

                            {status === 'error' && (
                                <h2 className="join-link-title join-link-error">
                                    {errorMessage}
                                </h2>
                            )}

                        </div>
                    </div>

                    {status !== 'loading' && (
                        <button
                            type="button"
                            className="join-link-close"
                            onClick={() => navigate('/calendar')}
                        >
                            Close
                        </button>
                    )}

                </div>
            </main>
        </div>
    );
}

export default JoinLinkPage;