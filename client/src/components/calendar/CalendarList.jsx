import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {createCalendar, deleteCalendar, toggleCalendarVisibility, removeSharedMember, updateCalendar, updateSharedMemberRole} from '../../services/calendarService.js';
import CalendarForm from './CalendarForm.jsx';
import ShareForm from '../ShareForm.jsx';
import CalendarDetails from './CalendarDetails.jsx';
import { CALENDAR_COLOR, HOLIDAY_COLOR } from '../../utils/colors.js';

function CalendarList({ calendars, user, onUpdate, showHolidays, onToggleHolidays }) {
    const navigate = useNavigate();
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [shareCalendarObj, setShareCalendarObj] = useState(null);
    const [editingCalendar, setEditingCalendar] = useState(null);
    const [viewingCalendar, setViewingCalendar] = useState(null);
    const [isMyCalendarsOpen, setIsMyCalendarsOpen] = useState(true);
    const [isOtherCalendarsOpen, setIsOtherCalendarsOpen] = useState(true);
    const [error, setError] = useState('');

    const handleOpenProfile = (targetId) => {
        if (!targetId) return;
        const idStr = String(targetId);
        navigate(idStr === String(user?.id) ? '/profile' : `/profile/${idStr}`);
    };

    const handleCreateCalendar = async (calendarData) => {
        setError('');
        try {
            await createCalendar(calendarData);
            setShowCreateForm(false);
            onUpdate();
        } catch (err) {
            setError(err.response?.data?.message || 'Server error');
        }
    };

    const handleUpdateCalendar = async (calendarData) => {
        setError('');
        try {
            await updateCalendar(calendarData.id, calendarData);
            setEditingCalendar(null);
            onUpdate();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update calendar');
        }
    };

    const handleDeleteCalendar = async (calendarId) => {
        setError('');
        try {
            await deleteCalendar(calendarId);
            setViewingCalendar(null);
            onUpdate();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete calendar');
        }
    };

    const handleToggleVisibility = async (calendarId, currentStatus) => {
        setError('');
        try {
            await toggleCalendarVisibility(calendarId, !currentStatus);
            onUpdate();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to toggle visibility');
        }
    };

    const handleRemoveMember = async (calendarId, userId) => {
        setError('');
        try {
            await removeSharedMember(calendarId, userId);
            onUpdate();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to remove member');
        }
    };

    const handleRoleChange = async (calendarId, userId, newRole) => {
        setError('');
        try {
            await updateSharedMemberRole(calendarId, userId, newRole);
            onUpdate();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update role');
        }
    };

    const startEditing = (calendar) => {
        setEditingCalendar(calendar);
    };

    const sharedCalendars = calendars.shared.map(cal => {
        const myMemberData = cal.sharedWith?.find(member => {
            const memberId = member.user?.id || member.user;
            const currentUserId = user?.id;
            return String(memberId) === String(currentUserId);
        });
        return {
            ...cal,
            myRole: myMemberData?.role,
            myStatus: myMemberData?.status,
            myIsHidden: myMemberData?.isHidden ?? false,
            isEditor: myMemberData?.role === 'editor'
        };
    });

    const acceptedShared = sharedCalendars.filter(cal => cal.myStatus === 'accepted');

    const getMemberName = (member) => {
        const memberObj = member.user;
        return memberObj?.login || memberObj?.email || memberObj?.id || memberObj;
    };

    useEffect(() => {
        const mediaQuery = window.matchMedia('(max-width: 710px)');
        const handleChange = (e) => {
            if (e.matches) {
                setShowCreateForm(false);
                setViewingCalendar(null);
                setEditingCalendar(null);
                setShareCalendarObj(null);
            }
        };
        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
    }, []);

    return (
        <div>
            <div className="sidebar-section">
                <div className="sidebar-section-header">
                    <h3 className="sidebar-section-title">My calendars</h3>
                    <div className="sidebar-section-controls">
                        <button className="sidebar-header-btn" onClick={() => setShowCreateForm(prev => !prev)}>+</button>
                        <button className="sidebar-header-btn" onClick={() => setIsMyCalendarsOpen(prev => !prev)}>
                            <span className={`sidebar-arrow ${isMyCalendarsOpen ? '' : 'sidebar-arrow-down'}`}>^</span>
                        </button>
                    </div>
                </div>

                {showCreateForm && (
                    <CalendarForm
                        onSubmit={handleCreateCalendar}
                        onCancel={() => setShowCreateForm(false)}
                    />
                )}

                {isMyCalendarsOpen && (
                    <div className="sidebar-card">
                        <ul className="sidebar-list">
                            {calendars.owned.map(cal => {
                                const calColor = cal.color || CALENDAR_COLOR;
                                const isVisible = !cal.isHidden;

                                return (
                                    <li key={cal.id} className="sidebar-item-block">
                                        <div className="sidebar-item-row">
                                            <div className="sidebar-item-main">
                                                {cal.isDefault ? (
                                                    <span className="sidebar-checkbox sidebar-checkbox-static" style={{ backgroundColor: calColor, borderColor: calColor }}><span className="sidebar-check-icon"></span></span>
                                                ) : (
                                                    <button className="sidebar-checkbox" style={{ backgroundColor: calColor, borderColor: calColor }} onClick={() => handleToggleVisibility(cal.id, cal.isHidden)}>
                                                        {isVisible && <span className="sidebar-check-icon"></span>}
                                                    </button>
                                                )}
                                                <span className="sidebar-item-name sidebar-item-clickable" onClick={() => setViewingCalendar(cal)}>{cal.name}</span>
                                            </div>

                                            <div className="sidebar-item-actions">
                                                <button className="sidebar-icon-btn sidebar-icon-edit" title="Edit" onClick={() => startEditing(cal)} />
                                                <button className="sidebar-icon-btn sidebar-icon-share" title="Share" onClick={() => setShareCalendarObj(cal)} />
                                                {!cal.isDefault && (
                                                    <button className="sidebar-icon-btn sidebar-icon-delete" title="Delete" onClick={() => handleDeleteCalendar(cal.id)} />
                                                )}
                                            </div>
                                        </div>

                                        {editingCalendar?.id === cal.id && (
                                            <CalendarForm
                                                key={cal.id}
                                                calendar={cal}
                                                onSubmit={handleUpdateCalendar}
                                                onCancel={() => setEditingCalendar(null)}
                                            />
                                        )}

                                        {cal.sharedWith?.length > 0 && (
                                            <ul className="sidebar-members-list">
                                                {cal.sharedWith.map(member => {
                                                    const memberObj = member.user;
                                                    const displayId = memberObj?.id || memberObj;

                                                    return (
                                                        <li key={displayId} className="sidebar-member-row">
                                                            <div className="sidebar-member-content">
                                                                <div className="sidebar-member-info">
                                                                    <span className="sidebar-member-name" onClick={() => handleOpenProfile(displayId)}>
                                                                        {getMemberName(member)}
                                                                    </span>
                                                                    <span className="sidebar-member-role-badge">({member.role})</span>
                                                                </div>

                                                                <div className="sidebar-member-controls">
                                                                    <select className="sidebar-member-select" value={member.role} onChange={(e) => handleRoleChange(cal.id, displayId, e.target.value)}>
                                                                        <option value="viewer">Viewer</option>
                                                                        <option value="editor">Editor</option>
                                                                    </select>
                                                                    <button type="button" className="sidebar-member-remove" onClick={() => handleRemoveMember(cal.id, displayId)} title="Remove" />
                                                                </div>
                                                            </div>
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                )}

                {shareCalendarObj && (
                    <ShareForm
                        type="calendar"
                        calendar={shareCalendarObj}
                        onUpdate={onUpdate}
                        onCancel={() => setShareCalendarObj(null)}
                    />
                )}
            </div>

            <div className="sidebar-section">
                <div className="sidebar-section-header">
                    <h3 className="sidebar-section-title">Other calendars</h3>
                    <div className="sidebar-section-controls">
                        <button className="sidebar-header-btn" onClick={() => setIsOtherCalendarsOpen(prev => !prev)}>
                            <span className={`sidebar-arrow ${isOtherCalendarsOpen ? '' : 'sidebar-arrow-down'}`}>^</span>
                        </button>
                    </div>
                </div>

                {isOtherCalendarsOpen && (
                    <div className="sidebar-card">
                        <ul className="sidebar-list">
                            <li className="sidebar-item-row">
                                <div className="sidebar-item-main">
                                    <button className="sidebar-checkbox" style={{ backgroundColor: HOLIDAY_COLOR, borderColor: HOLIDAY_COLOR }} onClick={onToggleHolidays}>
                                        {showHolidays && <span className="sidebar-check-icon"></span>}
                                    </button>
                                    <span className="sidebar-item-name">Holidays</span>
                                </div>
                            </li>

                            {acceptedShared.map(cal => {
                                const calColor = cal.color || CALENDAR_COLOR;
                                const isVisible = !cal.myIsHidden;

                                return (
                                    <li key={cal.id} className="sidebar-item-block">
                                        <div className="sidebar-item-row">
                                            <div className="sidebar-item-main">
                                                <button className="sidebar-checkbox" style={{ backgroundColor: calColor, borderColor: calColor }} onClick={() => handleToggleVisibility(cal.id, cal.myIsHidden)}>
                                                    {isVisible && <span className="sidebar-check-icon"></span>}
                                                </button>
                                                <span className="sidebar-item-name sidebar-item-clickable" onClick={() => setViewingCalendar(cal)}>{cal.name}</span>
                                                {cal.myRole && <span className="sidebar-item-role">({cal.myRole})</span>}
                                            </div>

                                            <div className="sidebar-item-actions">
                                                {cal.isEditor && (
                                                    <button className="sidebar-icon-btn sidebar-icon-edit" title="Edit" onClick={() => startEditing(cal)} />
                                                )}
                                            </div>
                                        </div>

                                        {editingCalendar?.id === cal.id && cal.isEditor && (
                                            <CalendarForm
                                                key={cal.id}
                                                calendar={cal}
                                                onSubmit={handleUpdateCalendar}
                                                onCancel={() => setEditingCalendar(null)}
                                            />
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                )}
            </div>

            {viewingCalendar && (
                <CalendarDetails
                    calendar={viewingCalendar}
                    onClose={() => setViewingCalendar(null)}
                />
            )}

            {error && <p>{error}</p>}
        </div>
    );
}

export default CalendarList;