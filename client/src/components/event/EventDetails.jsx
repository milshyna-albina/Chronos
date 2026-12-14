import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../context/AuthContext.js';
import ShareForm from '../ShareForm.jsx';
import {removeEventMember, updateEventMemberRole} from '../../services/eventService.js';
import { getAvatarUrl } from '../../utils/avatar.js';
import { NOTIFICATION_LABELS, formatDateTime, formatRecurrenceText, formatDate } from '../../utils/event.js';
import '../../styles/event/event_details.css';

function EventDetails({ event, onClose, onEdit, onDelete, onUpdate }) {
    const { user } = useAuthContext();
    const navigate = useNavigate();
    const [showShareForm, setShowShareForm] = useState(false);
    const [error, setError] = useState('');
    const [participants, setParticipants] = useState(event.participants || []);
    const [trackedEvent, setTrackedEvent] = useState(event);

    if (trackedEvent !== event) {
        setTrackedEvent(event);
        setParticipants(event.participants || []);
    }

    const canEdit = event.isEditable;
    const canDelete = event.isDeletable;
    const canShare = event.isShareable;
    const isAllDay = Boolean(event.isAllDay || event.isHoliday);
    const startDateFormatted = formatDate(event.startDate);
    const endDateFormatted = formatDate(event.endDate);
    const isSingleDayAllDay = isAllDay && startDateFormatted === endDateFormatted;

    const handleOpenProfile = (targetId) => {
        if (!targetId) return;
        const idStr = String(targetId);
        navigate(idStr === String(user?.id) ? '/profile' : `/profile/${idStr}`);
    };

    const handleRemoveMember = async (userId) => {
        setError('');
        try {
            await removeEventMember(event.calendarId, event.id, userId);

            setParticipants(prev =>
                prev.filter(member =>
                    String(member.user?.id || member.user) !== String(userId)
                )
            );
            if (onUpdate) await onUpdate();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to remove member');
        }
    };

    const handleRoleChange = async (userId, newRole) => {
        setError('');
        try {
            await updateEventMemberRole(event.calendarId, event.id, userId, newRole);
            setParticipants(prev =>
                prev.map(member =>
                    String(member.user?.id || member.user) === String(userId)
                        ? { ...member, role: newRole }
                        : member
                )
            );
            if (onUpdate) await onUpdate();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update role');
        }
    };

    const creatorObj = (event.createdBy && typeof event.createdBy === 'object') ? event.createdBy : null;
    const creatorId = creatorObj?.id || creatorObj?._id || (typeof event.createdBy === 'string' ? event.createdBy : null);
    const creatorName = creatorObj?.login || event.eventCreator || '';
    const creatorEmail = creatorObj?.email || '';
    const eventSwatchColor = event.displayColor || event.color;

    return (
        <div>
            {!showShareForm && (
                <div className="event-details-overlay" onClick={onClose}>
                    <div className="event-details-card" onClick={(e) => e.stopPropagation()}>
                        <h2 className="event-details-title">Event details</h2>

                        <div className="event-details-list">
                            <div className="event-details-item">
                                <span className="event-details-label">Name</span>
                                <span className="event-details-value">{event.name}</span>
                            </div>

                            {event.description && (
                                <div className="event-details-item">
                                    <span className="event-details-label">Description</span>
                                    <div className="event-details-value event-details-description">
                                        {event.description}
                                    </div>
                                </div>
                            )}

                            {event.calendarName && (
                              <div className="event-details-item">
                                  <span className="event-details-label">Calendar</span>
                                  <div className="event-details-calendar-wrap">
                                      {eventSwatchColor && (
                                        <span
                                          className="event-details-color-swatch"
                                          style={{ backgroundColor: eventSwatchColor }}
                                        />
                                      )}
                                      <span className="event-details-value">{event.calendarName}</span>
                                  </div>
                              </div>
                            )}

                            <div className="event-details-item">
                                <span className="event-details-label">Type</span>
                                <span className="event-details-type-badge">{event.type}</span>
                            </div>

                            <div className="event-details-meta-list">
                                <div className="event-details-meta-row">
                                    <span className="event-details-meta-icon event-details-time-icon" />
                                    <div className="event-details-time-values">
                                        {isAllDay ? (
                                            isSingleDayAllDay ? (
                                                <span className="event-details-value">{startDateFormatted} (All day)</span>
                                            ) : (
                                                <>
                                                    <span className="event-details-value">{startDateFormatted}</span>
                                                    <span className="event-details-value">{endDateFormatted}</span>
                                                </>
                                            )
                                        ) : (
                                            <>
                                                <span className="event-details-value">{formatDateTime(event.startDate)}</span>
                                                <span className="event-details-value">{formatDateTime(event.endDate)}</span>
                                            </>
                                        )}
                                    </div>
                                </div>

                                <div className="event-details-meta-row">
                                    <span className="event-details-meta-icon event-details-repeat-icon" />
                                    <span className="event-details-value">
                                        {formatRecurrenceText(event.recurrence)}
                                    </span>
                                </div>

                                <div className="event-details-meta-row">
                                    <span className="event-details-meta-icon event-details-notification-icon" />
                                    <span className="event-details-value">
                                        {NOTIFICATION_LABELS[event.notificationChannel] || event.notificationChannel}
                                        {event.notificationChannel !== 'none' && event.type !== 'reminder' &&
                                            ` (${event.reminderMinutesBefore} min before)`}
                                    </span>
                                </div>
                            </div>

                            {event.location && (
                                <div className="event-details-item">
                                    <span className="event-details-label">Location</span>
                                    <span className="event-details-value">{event.location}</span>
                                </div>
                            )}

                            {event.tags && event.tags.length > 0 && (
                                <div className="event-details-item">
                                    <span className="event-details-label">Tags</span>
                                    <div className="event-details-tags">
                                        {event.tags.map(tag => (
                                            <div key={tag.id || tag.name} className="event-details-tag">
                                                <span className="event-details-tag-dot" style={{ backgroundColor: tag.color }}/>
                                                <span>{tag.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {creatorName && (
                                <div className="event-details-item">
                                    <span className="event-details-label">Creator</span>
                                    <div className="event-details-person">
                                        <div className="event-details-person-main">
                                            <img className={`avatar event-details-avatar${creatorId ? ' profile-link' : ''}`} src={getAvatarUrl(creatorObj?.avatarPath || null)} alt="" onClick={() => handleOpenProfile(creatorId)}/>
                                            <div className="event-details-person-info">
                                                <span className={`event-details-person-name${creatorId ? ' profile-link' : ''}`} onClick={() => handleOpenProfile(creatorId)}>{creatorName}</span>
                                                {creatorEmail && creatorEmail !== creatorName && (
                                                    <span className={`event-details-person-email${creatorId ? ' profile-link' : ''}`} onClick={() => handleOpenProfile(creatorId)}>{creatorEmail}</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {participants.length > 0 && (
                                <div className="event-details-item">
                                    <span className="event-details-label">Shared with</span>
                                    <div className="event-details-participants">
                                        {participants.map(member => {
                                            const memberId = member.user?.id || member.user;
                                            const isSelf = String(memberId) === String(user?.id);
                                            const isPending = member.status === 'pending';
                                            const displayName = member.user?.login || member.user?.email || 'User';

                                            return (
                                                <div key={memberId} className="event-details-person">
                                                    <div className="event-details-person-main">
                                                        <img className={`avatar event-details-avatar${memberId ? ' profile-link' : ''}`} src={getAvatarUrl(member.user?.avatarPath || null)} alt="" onClick={() => handleOpenProfile(memberId)}/>
                                                        <div className="event-details-person-info">
                                                            <span className={`event-details-person-name${memberId ? ' profile-link' : ''}`} onClick={() => handleOpenProfile(memberId)}>
                                                                {displayName}
                                                                {isPending && (
                                                                    <span className="event-details-pending">(pending)</span>
                                                                )}
                                                            </span>
                                                            {member.user?.email && member.user?.login && (
                                                                <span className={`event-details-person-email${memberId ? ' profile-link' : ''}`} onClick={() => handleOpenProfile(memberId)}>{member.user.email}</span>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {canEdit && !isSelf ? (
                                                        <div className="event-details-member-controls">
                                                            <select className="event-details-role-select" value={member.role}
                                                                    onChange={(e) => handleRoleChange(memberId, e.target.value)}>
                                                                <option value="viewer">Viewer</option>
                                                                <option value="editor">Editor</option>
                                                            </select>
                                                            <button type="button" className="event-details-remove-btn"
                                                                    title="Remove" onClick={() => handleRemoveMember(memberId)}>
                                                                <span className="event-details-remove-icon" />
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <span className="event-details-role-badge">{member.role}</span>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>

                        {error && <p className="event-details-error">{error}</p>}

                        {(canShare || canEdit) && (
                            <div className="event-details-actions">
                                {canShare && (
                                    <button type="button" className="event-details-btn event-details-btn-primary" onClick={() => setShowShareForm(true)}>
                                        <span className="event-details-btn-icon event-details-share-icon" />
                                        <span>Share</span>
                                    </button>
                                )}

                                {canEdit && (
                                    <button type="button" className="event-details-btn event-details-btn-secondary" onClick={() => onEdit(event)}>
                                        <span className="event-details-btn-icon event-details-edit-icon" />
                                        <span>Edit</span>
                                    </button>
                                )}
                            </div>
                        )}

                        {canDelete && (
                            <div className="event-details-delete-row">
                                {event.isRecurring ? (
                                    <>
                                        <button type="button" className="event-details-delete-link"
                                            onClick={() => onDelete(event.calendarId, event.seriesId || event.id, {
                                                scope: 'this',
                                                occurrenceStart: event.occurrenceStart || event.startDate
                                            })}>
                                            <span className="event-details-delete-icon" />
                                            <span>Delete this event</span>
                                        </button>
                                        <button type="button" className="event-details-delete-link"
                                                onClick={() => onDelete(event.calendarId, event.seriesId || event.id, { scope: 'all' })}>
                                            <span className="event-details-delete-icon" />
                                            <span>Delete all events in the series</span>
                                        </button>
                                    </>
                                ) : (
                                    <button type="button" className="event-details-delete-link" onClick={() => onDelete(event.calendarId, event.id)}>
                                        <span className="event-details-delete-icon" />
                                        <span>Delete event</span>
                                    </button>
                                )}
                            </div>
                        )}

                        <div className="event-details-footer">
                            <button type="button" className="event-details-close" onClick={onClose}>
                                <span className="event-details-close-icon" />
                                <span>Close</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showShareForm && canShare && (
                <ShareForm
                    type="event"
                    calendarId={event.calendarId}
                    event={{ ...event, participants }}
                    onUpdate={onUpdate}
                    onCancel={() => setShowShareForm(false)}
                />
            )}
        </div>
    );
}

export default EventDetails;