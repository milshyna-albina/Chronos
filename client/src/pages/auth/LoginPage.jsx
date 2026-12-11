import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../../services/authService.js';
import { useAuthContext } from '../../context/AuthContext.js';
import { validateLoginForm } from '../../utils/validation.js';
import authImage from '../../assets/authpic.png';
import authSmallImage from '../../assets/authpic2.png';
import eyeIcon from '../../assets/eyeopened.png';
import eyeClosedIcon from '../../assets/eyeclosed.png';
import '../../styles/auth/auth.css';

function LoginPage() {
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState({});
    const [isInvalidCredentials, setIsInvalidCredentials] = useState(false);
    const [bottomError, setBottomError] = useState('');
    const [isUnconfirmedEmail, setIsUnconfirmedEmail] = useState(false);
    const [userEmail, setUserEmail] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { login } = useAuthContext();
    const navigate = useNavigate();

    const handleChange = (name, value) => {
        if (name === 'identifier') {
            setIdentifier(value);
        } else {
            setPassword(value);

            if (!value) {
                setShowPassword(false);
            }
        }

        setErrors(prev => ({
            ...prev,
            [name]: ''
        }));

        setIsInvalidCredentials(false);
        setBottomError('');
        setIsUnconfirmedEmail(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (isSubmitting) {
            return;
        }

        setBottomError('');
        setIsInvalidCredentials(false);
        setIsUnconfirmedEmail(false);
        setUserEmail('');

        const validationErrors = validateLoginForm(identifier, password);

        setErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) {
            return;
        }

        setIsSubmitting(true);

        try {
            const result = await loginUser({
                identifier,
                password
            });

            if (result.user) {
                login(result.user);
                navigate('/calendar');
            } else {
                setBottomError(result.message || 'Login failed');
            }
        } catch (error) {
            const errorMessage =
                error.response?.data?.message || 'Server error';

            if (errorMessage === 'Invalid credentials.') {
                setIsInvalidCredentials(true);
                setBottomError('Invalid credentials.');
            } else if (
                errorMessage === 'Please confirm your email first.'
            ) {
                setIsUnconfirmedEmail(true);
                setBottomError(errorMessage);

                if (error.response?.data?.email) {
                    setUserEmail(error.response.data.email);
                }
            } else if (
                errorMessage.toLowerCase().includes('identifier')
            ) {
                setErrors({
                    identifier: errorMessage
                });
            } else if (
                errorMessage.toLowerCase().includes('password')
            ) {
                setErrors({
                    password: errorMessage
                });
            } else {
                setBottomError(errorMessage);
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const navigateConfirmEmail = () => {
        navigate('/confirm-email', {
            state: { email: userEmail }
        });
    };

    return (
        <div className="login-page">
            <div className="login-image-container">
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

            <div className="login-form-container">
                <div className="login-form-content">
                    <h1>Login</h1>

                    <form onSubmit={handleSubmit} noValidate>
                        <div className="login-input-group">
                            <label htmlFor="identifier">
                                Login or email:
                            </label>
                            <input
                                type="text"
                                id="identifier"
                                placeholder="enter login or email..."
                                maxLength={30}
                                value={identifier}
                                disabled={isSubmitting}
                                className={
                                    errors.identifier || isInvalidCredentials
                                        ? 'input-error'
                                        : ''
                                }
                                onChange={(e) =>
                                    handleChange('identifier', e.target.value)
                                }
                            />
                            <span className="field-error">
                                {errors.identifier || ''}
                            </span>
                        </div>

                        <div className="login-input-group">
                            <label htmlFor="loginPassword">
                                Password:
                            </label>
                            <div className="password-input-wrapper">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    id="loginPassword"
                                    maxLength={50}
                                    placeholder="enter password..."
                                    value={password}
                                    disabled={isSubmitting}
                                    className={
                                        errors.password || isInvalidCredentials
                                            ? 'input-error'
                                            : ''
                                    }
                                    onChange={(e) =>
                                        handleChange('password', e.target.value)
                                    }
                                />

                                {password.length > 0 && (
                                    <button
                                        type="button"
                                        className="password-toggle"
                                        disabled={isSubmitting}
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
                                {errors.password || ''}
                            </span>
                        </div>

                        <button
                            type="submit"
                            className="login-submit"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Logging in...' : 'Log in'}
                        </button>

                        <p className="login-bottom-error">
                            {isUnconfirmedEmail ? (
                                <>
                                    Please confirm your email first.{' '}
                                    <button
                                        type="button"
                                        className="login-confirm-link"
                                        onClick={navigateConfirmEmail}
                                    >
                                        Confirm email
                                    </button>
                                </>
                            ) : (
                                bottomError || '\u00A0'
                            )}
                        </p>
                    </form>

                    <div className="login-links">
                        <Link to="/forgot-password">
                            Forgot password?
                        </Link>
                        <div className="login-register-link">
                            <span>Don't have an account?</span>
                            <Link to="/register">Sign up</Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default LoginPage;