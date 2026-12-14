import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { resetPassword } from '../../services/authService.js';
import { validatePassword } from '../../utils/validation.js';
import authImage from '../../assets/authpic.png';
import authSmallImage from '../../assets/authpic2.png';
import eyeIcon from '../../assets/eyeopened.png';
import eyeClosedIcon from '../../assets/eyeclosed.png';
import '../../styles/auth/auth.css';

function ResetPasswordPage() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
    const [passwordError, setPasswordError] = useState('');
    const [confirmError, setConfirmError] = useState('');
    const [serverError, setServerError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setPasswordError('');
        setConfirmError('');
        setServerError('');
        if (!token) {
            setServerError('Invalid or missing token.');
            return;
        }
        const validationError = validatePassword(password, passwordConfirmation);
        if (validationError) {
            if (validationError.toLowerCase().includes('match') || validationError.toLowerCase().includes('confirm')) {
                setConfirmError(validationError);
            } else {
                setPasswordError(validationError);
            }
            return;
        }
        try {
            const result = await resetPassword(token, password);
            if (result.message) {
                navigate('/login');
            } else {
                setServerError('Failed to reset password.');
            }
        } catch (err) {
            setServerError(err.response?.data?.message || 'Server error');
        }
    };

    return (
        <div className="reset-password-page">
            <div className="reset-password-image-container">
                <picture>
                    <source
                        media="(max-width: 550px)"
                        srcSet={authSmallImage}
                    />
                    <img
                        src={authImage}
                        alt="Chronos illustration"
                        className="auth-image"
                    />
                </picture>
            </div>
            <div className="reset-password-form-container">
                <div className="reset-password-form-content">
                    <h1>Create new password</h1>
                    <form onSubmit={handleSubmit} noValidate>
                        <div className="reset-password-input-group">
                            <label htmlFor="password">
                                New password:
                            </label>
                            <div className="password-input-wrapper">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    id="password"
                                    maxLength={50}
                                    placeholder="enter new password..."
                                    value={password}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        setPassword(value);
                                        setPasswordError('');
                                        setServerError('');

                                        if (!value) {
                                            setShowPassword(false);
                                        }
                                    }}
                                    className={passwordError ? 'input-error' : ''}
                                />

                                {password.length > 0 && (
                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() => setShowPassword(prev => !prev)}
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    >
                                        <img
                                            src={showPassword ? eyeClosedIcon : eyeIcon}
                                            alt=""
                                        />
                                    </button>
                                )}
                            </div>
                            <span className="field-error">
                                {passwordError || '\u00A0'}
                            </span>
                        </div>
                        <div className="reset-password-input-group">
                            <label htmlFor="passwordConfirmation">
                                Confirm password:
                            </label>
                            <div className="password-input-wrapper">
                                <input
                                    type={showPasswordConfirmation ? 'text' : 'password'}
                                    id="passwordConfirmation"
                                    maxLength={50}
                                    placeholder="confirm new password..."
                                    value={passwordConfirmation}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        setPasswordConfirmation(value);
                                        setConfirmError('');
                                        setServerError('');

                                        if (!value) {
                                            setShowPasswordConfirmation(false);
                                        }
                                    }}
                                    className={confirmError ? 'input-error' : ''}
                                />

                                {passwordConfirmation.length > 0 && (
                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() => setShowPasswordConfirmation(prev => !prev)}
                                        aria-label={
                                            showPasswordConfirmation ? 'Hide password' : 'Show password'
                                        }
                                    >
                                        <img
                                            src={showPasswordConfirmation ? eyeClosedIcon : eyeIcon}
                                            alt=""
                                        />
                                    </button>
                                )}
                            </div>
                            <span className="field-error">
                                {confirmError || '\u00A0'}
                            </span>
                        </div>
                        <div className="reset-password-buttons">
                            <Link to="/login" className="reset-password-back">
                                Back to login
                            </Link>
                            <div className="reset-password-submit-wrap">
                                <button type="submit" className="reset-password-submit">
                                    Save
                                </button>
                                <p className="reset-password-error">
                                    {serverError || '\u00A0'}
                                </p>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default ResetPasswordPage;