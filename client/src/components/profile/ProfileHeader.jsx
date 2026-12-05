import { getAvatarUrl } from '../../utils/avatar.js';
import '../../styles/profile/header_profile.css';

function ProfileHeader({ user }) {
    return (
        <header className="profile-header">
            <div className="profile-header-left">
                <span className="profile-header-logo"></span>
                <span className="profile-header-brand"></span>
            </div>

            <div className="profile-header-right">
                <div className="profile-header-user">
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
                        />
                    )}
                </div>
            </div>
        </header>
    );
}

export default ProfileHeader;