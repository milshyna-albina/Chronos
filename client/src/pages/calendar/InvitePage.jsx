import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getCalendarsWithEvents, respondToInvite } from '../../services/calendarService.js';
import { respondToEventInvite } from '../../services/eventService.js';
import { useAuthContext } from '../../context/AuthContext.js';
import ProfileHeader from '../../components/profile/ProfileHeader.jsx';
import '../../styles/calendar/join_calendar.css';

function InvitePage({ type }) {
    const { user, loading, logout } = useAuthContext();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const targetId = searchParams.get('id');

    const [invite, setInvite] = useState(null);
    const [error, setError] = useState('');

    const fetchInvite = useCallback(() => {
        getCalendarsWithEvents('', '')
            .then(data => {
                let foundInvite = null;
                if (type === 'event') {
                    const eventsList = data.pendingEvents || data.invitedEvents || [];
                    foundInvite = eventsList.find(ev => {
                        const participant = ev.participants?.find(p =>
                            String(p.user?.id || p.user) === String(user.id)
                        );
                        return String(ev.id) === String(targetId) && participant?.status === 'pending';
                    });
                } else {
                    const calendarsList = data.pendingCalendars || data.shared || [];
                    foundInvite = calendarsList.find(cal => {
                        const member = cal.sharedWith?.find(m =>
                            String(m.user?.id || m.user) === String(user.id)
                        );
                        return String(cal.id) === String(targetId) && member?.status === 'pending';
                    });
                }

                if (foundInvite) {
                    setInvite(foundInvite);
                } else {
                    navigate('/calendar', { replace: true });
                }
            })
            .catch(() => setError('Failed to load invites'));
    }, [user, navigate, targetId, type]);

    useEffect(() => {
        if (loading) return;

        if (!user) {
            navigate('/login', { replace: true });
            return;
        }

        if (targetId) {
            fetchInvite();
        } else {
            navigate('/calendar', { replace: true });
        }
    }, [fetchInvite, user, loading, targetId, navigate]);

    if (loading || !user) return null;

    const handleResponse = async (action) => {
        setError('');

        try {
            if (type === 'event') {
                const calendarId = invite.calendarId?.id || invite.calendarId;
                await respondToEventInvite(calendarId, invite.id, action);
            } else {
                await respondToInvite(invite.id, action);
            }
            navigate('/calendar');
        } catch (err) {
            setError(err.response?.data?.message || 'Server error');
        }
    };

    const inviterLogin = type === 'event' ? invite?.createdBy?.login : invite?.owner?.login;

    return (
        <div className="join-link-page">
            <ProfileHeader user={user} onLogout={logout} />

            <main className="join-link-main">
                {(invite || error) && (
                    <div className="join-link-card">
                        <div className="join-link-bow" />

                        <div className="join-link-content">
                            <div className="join-link-bunny" />

                            <div className="join-link-message">
                                {invite && (
                                    <p className="join-link-title">
                                        You have been invited
                                        <br />
                                        to join <span className="join-link-highlight">{invite.name}</span>
                                        <br />
                                        by <span className="join-link-highlight">{inviterLogin}</span>
                                    </p>
                                )}

                                {error && <p className="join-link-error">{error}</p>}
                            </div>
                        </div>

                        {invite && (
                            <div className="join-link-actions">
                                <button
                                    type="button"
                                    className="join-link-btn join-link-accept"
                                    onClick={() => handleResponse('accept')}
                                >
                                    Accept
                                </button>
                                <button
                                    type="button"
                                    className="join-link-btn join-link-decline"
                                    onClick={() => handleResponse('decline')}
                                >
                                    Decline
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}

export default InvitePage;