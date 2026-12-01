import { useState, useEffect } from 'react';
import {shareCalendar, generateShareLink, disableShareLink} from '../services/calendarService.js';
import {shareEvent, generateEventShareLink, disableEventShareLink} from '../services/eventService.js';
import { searchUsers } from '../services/userService.js';
import { getAvatarUrl } from '../utils/avatar.js';
import { useAuthContext } from '../context/AuthContext.js';
import { getEmailError } from '../utils/validation.js';
import '../styles/calendar/share_form.css';

function ShareForm({ type, calendar, event, calendarId, onUpdate, onCancel }) {
    const { user: currentUser } = useAuthContext();
    const isEvent = type === 'event';
    const item = isEvent ? event : calendar;
    const itemId = isEvent ? event.id : calendar.id;
    const currentCalendarId = isEvent ? calendarId : calendar.id;
    const [searchEmail, setSearchEmail] = useState('');
    const [selectedUser, setSelectedUser] = useState(null);
    const [inviteRole, setInviteRole] = useState('viewer');
    const [users, setUsers] = useState([]);
    const [hasSearched, setHasSearched] = useState(false);
    const [isLinkSettingsOpen, setIsLinkSettingsOpen] = useState(false);
    const [linkRole, setLinkRole] = useState(item?.publicRole || 'viewer');
    const [generatedLink, setGeneratedLink] = useState('');
    const [isPublicEnabled, setIsPublicEnabled] = useState(Boolean(item?.isPublicEnabled));
    const [copied, setCopied] = useState(false);
    const [emailError, setEmailError] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const query = searchEmail.trim();
        if (!query || getEmailError(query) || !/[a-zA-Z0-9]/.test(query) || (selectedUser && selectedUser.email === query)) {
            return;
        }

        const timer = setTimeout(async () => {
            try {
                const result = await searchUsers(query);
                setUsers(result.users || []);
                setHasSearched(true);
            } catch {
                setUsers([]);
                setHasSearched(false);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [searchEmail, selectedUser]);

    const handleSelectSuggestion = (foundUser) => {
        setSelectedUser(foundUser);
        setSearchEmail(foundUser.email);
        setUsers([]);
        setHasSearched(false);
        setEmailError('');
    };

    const handleSendInvite = async (e) => {
        e.preventDefault();
        const query = searchEmail.trim();

        if (!query) {
            setEmailError('Email address is required.');
            return;
        }

        const matchedUser = selectedUser || users.find(
            u => u.email?.toLowerCase() === query.toLowerCase()
        );
        const targetEmail = matchedUser ? matchedUser.email : query;

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
            setEmailError('Invalid email format.');
            return;
        }

        setEmailError('');
        setError('');
        setIsSubmitting(true);
        try {
            if (isEvent) {
                await shareEvent(currentCalendarId, itemId, {
                    email: targetEmail,
                    role: inviteRole
                });
            } else {
                await shareCalendar(itemId, {
                    email: targetEmail,
                    role: inviteRole
                });
            }

            setSearchEmail('');
            setSelectedUser(null);
            setUsers([]);
            setHasSearched(false);
            if (onUpdate) onUpdate();
        } catch (err) {
            const rawMessage = err.response?.data?.message;
            setEmailError(typeof rawMessage === 'string' ? rawMessage : 'Failed to send invite.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleGenerateLink = async () => {
        setError('');
        setIsSubmitting(true);
        try {
            const res = isEvent
                ? await generateEventShareLink(currentCalendarId, itemId, linkRole)
                : await generateShareLink(itemId, linkRole);

            setGeneratedLink(res.link || '');
            setIsPublicEnabled(true);
            setIsLinkSettingsOpen(false);
            if (onUpdate) onUpdate();
        } catch (err) {
            setError(err.response?.data?.message || 'Error generating link');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDisableLink = async () => {
        setError('');
        if (!isPublicEnabled) {
            setIsLinkSettingsOpen(false);
            return;
        }

        setIsSubmitting(true);
        try {
            if (isEvent) {
                await disableEventShareLink(currentCalendarId, itemId);
            } else {
                await disableShareLink(itemId);
            }

            setGeneratedLink('');
            setIsPublicEnabled(false);
            setIsLinkSettingsOpen(false);
            if (onUpdate) onUpdate();
        } catch (err) {
            setError(err.response?.data?.message || 'Error disabling link');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCopyLink = async () => {
        if (!generatedLink) return;
        try {
            await navigator.clipboard.writeText(generatedLink);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setError('Failed to copy link');
        }
    };

    const handleCloseLinkSettings = () => {
        setError('');
        setLinkRole(item?.publicRole || 'viewer');
        setIsLinkSettingsOpen(false);
    };

    const rawOwner = isEvent ? event?.createdBy : calendar?.owner;
    const ownerObj = (rawOwner && typeof rawOwner === 'object') ? rawOwner : currentUser;
    const ownerId = String(ownerObj?.id || rawOwner || currentUser?.id || '');
    const isOwnerCurrentUser = ownerId === String(currentUser?.id);
    const ownerAvatarPath = ownerObj?.avatarPath || (isOwnerCurrentUser ? currentUser?.avatarPath : null);
    const rawMembers = isEvent ? (event?.participants || []) : (calendar?.sharedWith || []);
    const totalMembersCount = (ownerObj ? 1 : 0) + rawMembers.length;

    if (isLinkSettingsOpen) {
        return (
            <div className="calendar-modal-overlay" onClick={handleCloseLinkSettings}>
                <div className="link-settings-card" onClick={(e) => e.stopPropagation()}>
                    <div className="link-settings-header">
                        <span className="link-settings-icon"></span>
                        <div>
                            <h3 className="link-settings-title">Invitation Link Settings</h3>
                            <p className="link-settings-subtitle">Anyone with the {isEvent ? 'event' : 'calendar'} invitation link can join as:</p>
                        </div>
                    </div>

                    <div className="link-settings-options">
                        <div className="link-option-card" onClick={() => setLinkRole('viewer')}>
                            <span className="link-option-radio">
                                {linkRole === 'viewer' && <span className="link-option-radio-inner" />}
                            </span>
                            <div className="link-option-text">
                                <span className="link-option-title">Viewer</span>
                                <span className="link-option-desc">Viewers can view events but cannot make changes to the {isEvent ? 'event' : 'calendar'}.</span>
                            </div>
                        </div>

                        <div className="link-option-card" onClick={() => setLinkRole('editor')}>
                            <span className="link-option-radio">
                                {linkRole === 'editor' && <span className="link-option-radio-inner" />}
                            </span>
                            <div className="link-option-text">
                                <span className="link-option-title">Editor</span>
                                <span className="link-option-desc">Editors can view, as well as change certain {isEvent ? 'event' : 'calendar'} settings.</span>
                            </div>
                        </div>
                    </div>

                    <p className="share-error-text">{error}</p>

                    <div className={`link-settings-footer ${!isPublicEnabled ? 'link-settings-footer-single' : ''}`}>
                        {isPublicEnabled && (
                            <button className="link-delete-btn" disabled={isSubmitting} onClick={handleDisableLink}>Delete</button>
                        )}
                        <button className="share-btn-primary" disabled={isSubmitting} onClick={handleGenerateLink}>Create</button>
                    </div>

                    <div className="share-modal-footer">
                        <button className="share-modal-cancel" onClick={handleCloseLinkSettings}>
                            <span className="share-modal-cancel-icon"></span>
                            <span>Cancel</span>
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="calendar-modal-overlay">
            <div className="share-modal-card">
                <h2 className="share-modal-title">
                    Share {isEvent ? 'event' : 'calendar'}
                </h2>

                <form className="share-invite-block" onSubmit={handleSendInvite} noValidate>
                    <div className="share-invite-row">
                        <div className={`share-input-wrapper ${emailError ? 'share-input-wrapper-error' : ''}`}>
                            <span className="share-input-icon" aria-hidden="true"></span>
                            <input type="email" className="share-input" placeholder="Enter email address..." value={searchEmail}
                                   onChange={(e) => {
                                       const value = e.target.value;
                                       const realtimeError = getEmailError(value);
                                       setSearchEmail(value);
                                       setSelectedUser(null);
                                       setHasSearched(false);
                                       setEmailError(realtimeError);
                                       if (!value.trim() || realtimeError || !/[a-zA-Z0-9]/.test(value)) {
                                           setUsers([]);
                                       }
                                   }}
                            />
                            {searchEmail && (
                                <button className="share-clear-btn"
                                        onClick={() => {
                                            setSearchEmail('');
                                            setSelectedUser(null);
                                            setUsers([]);
                                            setHasSearched(false);
                                            if (emailError) setEmailError('');
                                        }}
                                ></button>
                            )}
                        </div>

                        <select className="share-role-select" value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}>
                            <option value="viewer">Viewer</option>
                            <option value="editor">Editor</option>
                        </select>
                    </div>

                    <span className="share-field-error">{emailError}</span>

                    {users.length > 0 && (
                        <div className="share-suggestions">
                            {users.map((u) => (
                                <button key={u.id} className="share-suggestion-item" onClick={() => handleSelectSuggestion(u)}>
                                    <img className="avatar share-member-avatar" src={getAvatarUrl(u.avatarPath)} alt="" />
                                    <span className="share-member-details">
                                        <span className="share-member-name">{u.login}</span>
                                        <span className="share-member-email">{u.email}</span>
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}

                    {hasSearched && users.length === 0 && !emailError && (
                        <div className="share-suggestions">
                            <p className="share-suggestion-empty">No users found.</p>
                        </div>
                    )}

                    <div className="share-invite-actions">
                        <button type="submit" className="share-btn-primary" disabled={isSubmitting}>
                            Send
                        </button>
                    </div>
                </form>

                <p className="share-error-text">{error}</p>

                <div className="share-link-box">
                    <div className="share-link-header">
                        <div className="share-link-info">
                            <span className="share-link-title">
                                {isPublicEnabled ? 'Invitation link enabled' : 'Create an invitation link'}
                            </span>
                            <span className="share-link-trigger">
                                {isPublicEnabled
                                    ? `Anyone with the link can ${linkRole === 'editor' ? 'edit' : 'view'}`
                                    : 'Anyone with the link can...'}
                            </span>
                        </div>

                        <button className="share-link-plus-btn" title="Invitation link settings"
                                onClick={() => {
                                    setError('');
                                    setIsLinkSettingsOpen(true);
                                }}
                        >+</button>
                    </div>

                    {generatedLink && (
                        <div className="share-generated-row">
                            <input type="text" className="share-generated-input" readOnly value={generatedLink} />
                            <button className="share-copy-btn" onClick={handleCopyLink}>
                                {copied ? 'Copied' : 'Copy'}
                            </button>
                        </div>
                    )}
                </div>

                <div className="share-members-section">
                    <h3 className="share-members-heading">
                        Members of {isEvent ? 'event' : 'calendar'} ({totalMembersCount})
                    </h3>

                    <div className="share-members-card">
                        {ownerObj && (
                            <div className="share-member-item">
                                <div className="share-member-left">
                                    <img className="avatar share-member-avatar" src={getAvatarUrl(ownerAvatarPath)} alt="" />
                                    <div className="share-member-details">
                                        <span className="share-member-name">
                                            {ownerObj.login || ownerObj.email} {isOwnerCurrentUser ? '(you)' : ''}
                                        </span>
                                        {ownerObj.email && (
                                            <span className="share-member-email">{ownerObj.email}</span>
                                        )}
                                    </div>
                                </div>
                                <div className="share-member-right">
                                    <span className="share-member-role-label">Owner</span>
                                </div>
                            </div>
                        )}

                        {rawMembers.map((member) => {
                            const memberUser = (member.user && typeof member.user === 'object') ? member.user : null;
                            const memberId = String(memberUser?.id || member.user);
                            const displayName = memberUser?.login || memberUser?.email || memberId;
                            const displayEmail = memberUser?.email || '';
                            const roleLabel = member.role ? member.role.charAt(0).toUpperCase() + member.role.slice(1) : 'Viewer';

                            return (
                                <div key={memberId} className="share-member-item">
                                    <div className="share-member-left">
                                        <img className="avatar share-member-avatar" src={getAvatarUrl(memberUser?.avatarPath)} alt=""/>
                                        <div className="share-member-details">
                                            <span className="share-member-name">
                                                {displayName} {member.status === 'pending' ? '(pending)' : ''}
                                            </span>
                                            {displayEmail && (
                                                <span className="share-member-email">{displayEmail}</span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="share-member-right">
                                        <span className="share-member-role-label">{roleLabel}</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="share-modal-footer">
                    <button className="share-modal-cancel" onClick={onCancel}>
                        <span className="share-modal-cancel-icon"></span>
                        <span>Cancel</span>
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ShareForm;