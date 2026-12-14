import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../context/AuthContext.js';
import { getUserById } from '../../services/userService.js';
import { getAvatarUrl } from '../../utils/avatar.js';
import { COUNTRIES } from '../../utils/countries.js';
import ProfileHeader from '../../components/profile/ProfileHeader.jsx';
import '../../styles/profile/profile.css';

function ViewProfilePage() {
    const { id } = useParams();
    const { user, logout, loading } = useAuthContext();
    const navigate = useNavigate();

    const targetId = id || user?.id;
    const isOwnProfile = !id || String(id) === String(user?.id);

    const [profile, setProfile] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!loading && !user) {
            navigate('/', { replace: true });
        }
    }, [user, loading, navigate]);

    useEffect(() => {
        if (!targetId) return;

        const fetchUser = async () => {
            try {
                const result = await getUserById(targetId);
                setProfile(result.user);
            } catch (err) {
                setError(err.response?.data?.message || 'Server error');
            }
        };

        fetchUser();
    }, [targetId]);

    const countryName = COUNTRIES.find(
        country => country.code === profile?.country
    );

    if (loading || !user) {
        return null;
    }

    return (
        <div className="profile-page">
            <ProfileHeader user={user} onLogout={logout} />

            <main className="profile-main">
                {error && (
                    <p className="profile-message profile-error">
                        {error}
                    </p>
                )}

                {profile && (
                    <section className="profile-card profile-view-card">
                        <div className="profile-view-body">
                            <div className="profile-avatar-section">
                                <div className="profile-avatar-wrapper">
                                    <img
                                        className="avatar profile-edit-avatar"
                                        src={getAvatarUrl(profile.avatarPath)}
                                        alt="Avatar"
                                    />
                                </div>
                            </div>


                            <div className="profile-view-fields">
                                <div className="profile-view-field">
                                    <span className="profile-view-icon profile-username-icon"></span>
                                    <span className="profile-view-value">
                                        {profile.login}
                                    </span>
                                </div>

                                <div className="profile-view-field">
                                    <span className="profile-view-icon profile-email-icon"></span>
                                    <span className="profile-view-value">
                                        {profile.email}
                                    </span>
                                </div>

                                <div className="profile-view-field">
                                    <span className="profile-view-icon profile-country-icon"></span>
                                    <span className="profile-view-value">
                                        {countryName?.name || profile.country || 'Not provided'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="profile-view-actions">
                            {isOwnProfile && (
                                <button
                                    type="button"
                                    className="profile-save-button profile-edit-profile-button"
                                    onClick={() => navigate('/profile/edit')}
                                >
                                    <span className="profile-action-icon profile-edit-icon"></span>
                                    Edit profile
                                </button>
                            )}

                            <button
                                type="button"
                                className="profile-close-button"
                                onClick={() => navigate('/calendar')}
                            >
                                <span className="profile-action-icon profile-close-icon"></span>
                                Close
                            </button>
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}

export default ViewProfilePage;