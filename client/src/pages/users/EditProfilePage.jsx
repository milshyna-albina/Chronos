import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../context/AuthContext.js';
import { updateAvatar, updateUser, changePassword, deleteUser } from '../../services/userService.js';
import { getAvatarUrl } from '../../utils/avatar.js';
import { COUNTRIES } from '../../utils/countries.js';
import { validateRegistrationForm, validatePassword, getEmailError } from '../../utils/validation.js';
import ProfileHeader from '../../components/profile/ProfileHeader.jsx';
import '../../styles/profile/profile.css';
import '../../styles/profile/delete_modal.css';

function EditProfilePage() {
    const { user, login, logout, loading } = useAuthContext();
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    useEffect(() => {
        if (!loading && !user) {
            navigate('/', { replace: true });
        }
    }, [user, loading, navigate]);

    const [userLogin, setUserLogin] = useState(user?.login || '');
    const [email, setEmail] = useState(user?.email || '');
    const [country, setCountry] = useState(user?.country || 'UA');
    const [avatar, setAvatar] = useState(null);
    const [isPasswordOpen, setIsPasswordOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');

    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);

    const [errors, setErrors] = useState({
        login: '',
        email: '',
        oldPassword: '',
        newPassword: '',
        passwordConfirmation: '',
        general: ''
    });

    useEffect(() => {
        if (user) {
            setUserLogin(user.login || '');
            setEmail(user.email || '');
            setCountry(user.country || 'UA');
        }
    }, [user]);

    const handleFieldChange = (setter, value, field) => {
        setter(value);

        setErrors((prev) => ({
            ...prev,
            [field]: '',
            general: ''
        }));
    };

    const handleUpdate = async (e) => {
        e.preventDefault();

        if (isSaving) return;

        const validationErrors = validateRegistrationForm(
            userLogin,
            email,
            '',
            ''
        );

        const emailError = getEmailError(email);

        if (emailError) {
            validationErrors.email = emailError;
        }

        const updatedErrors = {
            login: validationErrors.login || '',
            email: validationErrors.email || '',
            oldPassword: '',
            newPassword: '',
            passwordConfirmation: '',
            general: ''
        };

        const isPasswordChangeRequested = Boolean(
            oldPassword || newPassword || passwordConfirmation
        );

        if (isPasswordChangeRequested) {
            if (!oldPassword) {
                updatedErrors.oldPassword = 'This field is required';
            }
            if (!newPassword) {
                updatedErrors.newPassword = 'This field is required';
            }
            if (!passwordConfirmation) {
                updatedErrors.passwordConfirmation = 'This field is required';
            }

            if (newPassword && passwordConfirmation) {
                const passwordError = validatePassword(newPassword, passwordConfirmation);

                if (passwordError === 'Passwords do not match') {
                    updatedErrors.passwordConfirmation = passwordError;
                } else if (passwordError) {
                    updatedErrors.newPassword = passwordError;
                }
            }
        }

        if (
            updatedErrors.login ||
            updatedErrors.email ||
            updatedErrors.oldPassword ||
            updatedErrors.newPassword ||
            updatedErrors.passwordConfirmation
        ) {
            setErrors(updatedErrors);
            return;
        }

        setErrors({
            login: '',
            email: '',
            oldPassword: '',
            newPassword: '',
            passwordConfirmation: '',
            general: ''
        });

        setIsSaving(true);

        try {
            const result = await updateUser({
                login: userLogin,
                email,
                country
            });

            let updatedUser = result.user;

            if (avatar) {
                const avatarResult = await updateAvatar(avatar);

                updatedUser = {
                    ...updatedUser,
                    avatarPath: avatarResult.avatarPath
                };
            }

            login(updatedUser);

            if (isPasswordChangeRequested) {
                await changePassword({
                    old_password: oldPassword,
                    new_password: newPassword,
                    password_confirmation: passwordConfirmation
                });
            }

            navigate('/profile');
        } catch (err) {
            const msg = err.response?.data?.message || err.message || 'Server error';
            const lower = msg.toLowerCase();

            if (lower.includes('login') || lower.includes('username')) {
                setErrors((prev) => ({ ...prev, login: msg }));
            } else if (lower.includes('email')) {
                setErrors((prev) => ({ ...prev, email: msg }));
            } else if (lower.includes('old password')) {
                setErrors((prev) => ({ ...prev, oldPassword: msg }));
            } else if (lower.includes('match')) {
                setErrors((prev) => ({ ...prev, passwordConfirmation: msg }));
            } else if (lower.includes('password')) {
                setErrors((prev) => ({ ...prev, newPassword: msg }));
            } else {
                setErrors((prev) => ({ ...prev, general: msg }));
            }
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        navigate('/profile');
    };

    const handleOpenDeleteModal = () => {
        setIsDeleteModalOpen(true);
    };

    const handleCloseDeleteModal = () => {
        if (isDeleting) return;
        setIsDeleteModalOpen(false);
    };

    const handleConfirmDelete = async () => {
        if (isDeleting) return;
        setIsDeleting(true);

        try {
            await deleteUser();
            await logout();
        } catch (err) {
            setIsDeleteModalOpen(false);
            setErrors((prev) => ({
                ...prev,
                general: err.response?.data?.message || 'Server error'
            }));
        } finally {
            setIsDeleting(false);
        }
    };

    const handlePasswordChange = (value, setValue, setShowPassword, field) => {
        setValue(value);

        if (!value) {
            setShowPassword(false);
        }

        setErrors((prev) => ({
            ...prev,
            [field]: '',
            general: ''
        }));
    };

    if (loading || !user) {
        return null;
    }

    return (
        <div className="profile-page">
            <ProfileHeader user={user} onLogout={logout} />

            <main className="profile-main">
                <form noValidate className={`profile-card ${isPasswordOpen ? 'password-open' : ''}`} onSubmit={handleUpdate}>
                    <h1 className="profile-title">Edit profile</h1>

                    <div className="profile-avatar-section">
                        <div className="profile-avatar-wrapper">
                            <img className="avatar profile-edit-avatar" src={avatar ? URL.createObjectURL(avatar) : getAvatarUrl(user?.avatarPath)} alt="Avatar"/>
                            <button type="button" className="profile-avatar-camera" onClick={() => fileInputRef.current?.click()} aria-label="Change avatar"/>
                            <input ref={fileInputRef} className="profile-avatar-input" type="file" accept="image/*"
                                   onChange={(e) => {
                                    setAvatar(e.target.files?.[0] || null);
                                    setErrors((prev) => ({
                                        ...prev,
                                        general: ''
                                    }));
                                }}
                            />
                        </div>
                    </div>

                    <div className="profile-fields">
                        <div className="profile-field">
                            <label htmlFor="profile-login">Username</label>
                            <div className="profile-field-control">
                                <input id="profile-login" type="text" value={userLogin} maxLength={30} placeholder="enter login..." className={errors.login ? 'input-error' : ''}
                                       onChange={(e) =>
                                            handleFieldChange(
                                                setUserLogin,
                                                e.target.value,
                                                'login'
                                            )
                                       }
                                       required
                                />
                                <p className="profile-field-error">
                                    {errors.login}
                                </p>
                            </div>
                        </div>

                        <div className="profile-field">
                            <label htmlFor="profile-email">Email address</label>
                            <div className="profile-field-control">
                                <input id="profile-email" type="email" value={email} maxLength={50} placeholder="enter email adress..." className={errors.email ? 'input-error' : ''}
                                       onChange={(e) =>
                                            handleFieldChange(
                                                setEmail,
                                                e.target.value,
                                                'email'
                                            )
                                       }
                                       required
                                />
                                <p className="profile-field-error">
                                    {errors.email}
                                </p>
                            </div>
                        </div>

                        <div className="profile-field">
                            <label htmlFor="profile-country">Country</label>

                            <div className="profile-country-select">
                                <select id="profile-country" value={country} onChange={(e) => setCountry(e.target.value)}>
                                    {COUNTRIES.map((c) => (
                                        <option key={c.code} value={c.code}>
                                            {c.name} ({c.code})
                                        </option>
                                    ))}
                                </select>

                                <span className="profile-country-arrow"></span>
                            </div>
                        </div>
                    </div>

                    <div className="profile-password-section">
                        <button type="button" className="profile-password-toggle" onClick={() => setIsPasswordOpen((prev) => !prev)}>
                            <span>Change password</span>
                            <span className={`profile-password-arrow ${isPasswordOpen ? 'open' : ''}`}/>
                        </button>

                        {isPasswordOpen && (
                            <div className="profile-password-fields">
                                <div className="profile-field">
                                    <label htmlFor="old-password">Old password</label>

                                    <div className="profile-field-control">
                                        <div className="profile-password-input-group">
                                            <input id="old-password" type={showOldPassword ? 'text' : 'password'} placeholder="enter old password..."
                                                   className={errors.oldPassword ? 'input-error' : ''} value={oldPassword}
                                                   onChange={(e) =>
                                                        handlePasswordChange(
                                                            e.target.value,
                                                            setOldPassword,
                                                            setShowOldPassword,
                                                            'oldPassword'
                                                        )
                                                   }
                                            />

                                            {oldPassword.length > 0 && (
                                                <button type="button" className={`password-toggle ${showOldPassword ? 'eye-open' : 'eye-closed'}`}
                                                    onClick={() => setShowOldPassword((prev) => !prev)} aria-label={ showOldPassword ? 'Hide password' : 'Show password' }/>
                                            )}
                                        </div>
                                        <p className="profile-field-error">
                                            {errors.oldPassword}
                                        </p>
                                    </div>
                                </div>

                                <div className="profile-field">
                                    <label htmlFor="new-password">New password</label>

                                    <div className="profile-field-control">
                                        <div className="profile-password-input-group">
                                            <input id="new-password" type={showNewPassword ? 'text' : 'password'} value={newPassword}
                                                placeholder="enter new password..." className={errors.newPassword ? 'input-error' : ''}
                                                onChange={(e) =>
                                                    handlePasswordChange(
                                                        e.target.value,
                                                        setNewPassword,
                                                        setShowNewPassword,
                                                        'newPassword'
                                                    )
                                                }
                                            />

                                            {newPassword.length > 0 && (
                                                <button type="button" className={`password-toggle ${showNewPassword ? 'eye-open' : 'eye-closed'}`}
                                                    onClick={() => setShowNewPassword((prev) => !prev)} aria-label={ showNewPassword ? 'Hide password' : 'Show password' } />
                                            )}
                                        </div>
                                        <p className="profile-field-error">
                                            {errors.newPassword}
                                        </p>
                                    </div>
                                </div>

                                <div className="profile-field">
                                    <label htmlFor="password-confirmation">
                                        Confirm password
                                    </label>

                                    <div className="profile-field-control">
                                        <div className="profile-password-input-group">
                                            <input id="password-confirmation" type={ showPasswordConfirmation ? 'text' : 'password' }
                                                placeholder="confirm new password..." className={errors.passwordConfirmation ? 'input-error' : ''}
                                                value={passwordConfirmation}
                                                onChange={(e) =>
                                                    handlePasswordChange(
                                                        e.target.value,
                                                        setPasswordConfirmation,
                                                        setShowPasswordConfirmation,
                                                        'passwordConfirmation'
                                                    )
                                                }
                                            />

                                            {passwordConfirmation.length > 0 && (
                                                <button type="button"
                                                    className={`password-toggle ${showPasswordConfirmation ? 'eye-open' : 'eye-closed'}`}
                                                    onClick={() =>
                                                        setShowPasswordConfirmation(
                                                            (prev) => !prev
                                                        )
                                                    }
                                                    aria-label={
                                                        showPasswordConfirmation
                                                            ? 'Hide password'
                                                            : 'Show password'
                                                    }
                                                />
                                            )}
                                        </div>
                                        <p className="profile-field-error">
                                            {errors.passwordConfirmation}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {errors.general && (
                        <p className="profile-message profile-error">
                            {errors.general}
                        </p>
                    )}

                    <div className="profile-actions">
                        <button type="submit" className="profile-save-button" disabled={isSaving}>
                            <span className="profile-save-icon"></span>
                            Save
                        </button>

                        <button type="button" className="profile-cancel-button" onClick={handleCancel} disabled={isSaving}>
                            <span className="profile-cancel-icon"></span>
                            Cancel
                        </button>
                    </div>

                    <button type="button" className="profile-delete-button" onClick={handleOpenDeleteModal}>
                        <span className="profile-delete-icon"></span>
                        Delete account
                    </button>
                </form>
            </main>

            {isDeleteModalOpen && (
                <div className="delete-modal-overlay" onClick={handleCloseDeleteModal}>
                    <div className="delete-modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="delete-modal-bunny" />
                        <h2 className="delete-modal-title">
                            Delete your account?
                        </h2>
                        <p className="delete-modal-subtitle">
                            This action cannot be undone. This will permanently
                            delete your account, profile and all associated
                            data.
                        </p>
                        <div className="delete-modal-actions">
                            <button type="button" className="delete-modal-confirm-btn" onClick={handleConfirmDelete} disabled={isDeleting}>
                                <span className="delete-modal-icon delete-modal-trash-icon"></span>
                                <span>{isDeleting ? 'Deleting...' : 'Delete'}</span>
                            </button>
                            <button type="button" className="delete-modal-cancel-btn" onClick={handleCloseDeleteModal} disabled={isDeleting}>
                                <span className="delete-modal-icon delete-modal-close-icon"></span>
                                <span>Cancel</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default EditProfilePage;
