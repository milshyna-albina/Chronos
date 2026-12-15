import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getAvatarUrl } from '../../utils/avatar.js';
import '../../styles/profile/header_profile.css';

function ProfileHeader({ user, onLogout }) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const userMenuRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (
                userMenuRef.current &&
                !userMenuRef.current.contains(e.target)
            ) {
                setIsMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleLogout = async () => {
        setIsMenuOpen(false);
        await onLogout();
    };

    return (
        <header className="profile-header">
            <Link to="/calendar" className="profile-header-left" aria-label="Chronos">
                <span className="profile-header-logo"></span>
                <span className="profile-header-brand"></span>
            </Link>

            <div className="profile-header-right">
                <div className="profile-header-user" ref={userMenuRef}>
                    <div className="profile-header-user-info">
                        {user && (
                            <span className="profile-header-login">
                                {user.login}
                            </span>
                        )}
                        {user && (
                            <span className="profile-header-email">
                                {user.email}
                            </span>
                        )}
                    </div>

                    {user && (
                        <img
                            className="avatar profile-header-avatar"
                            src={getAvatarUrl(user.avatarPath)}
                            alt="Avatar"
                            onClick={() => setIsMenuOpen((prev) => !prev)}
                        />
                    )}

                    {isMenuOpen && (
                        <div className="profile-user-menu">
                            <button
                                type="button"
                                className="profile-user-menu-item"
                                onClick={handleLogout}
                            >
                                <span className="profile-user-menu-icon"></span>
                                <span>Log out</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

export default ProfileHeader;