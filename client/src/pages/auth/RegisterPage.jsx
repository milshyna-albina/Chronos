import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../../services/authService.js';
import { detectCountryByIP } from '../../utils/countries.js';
import { validateRegistrationForm } from '../../utils/validation.js';

import authImage from '../../assets/authpic.png';
import authSmallImage from '../../assets/authpic2.png';
import eyeIcon from '../../assets/eyeopened.png';
import eyeClosedIcon from '../../assets/eyeclosed.png';

import '../../styles/auth/auth.css';

function RegisterPage() {
    const [login, setLogin] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();

    const handleChange = (name, value) => {
        const setters = {
            login: setLogin,
            email: setEmail,
            password: setPassword,
            passwordConfirmation: setPasswordConfirmation
        };

        setters[name](value);

        if (name === 'password' && !value) {
            setShowPassword(false);
        }

        if (name === 'passwordConfirmation' && !value) {
            setShowPasswordConfirmation(false);
        }

        setErrors(prev => {
            const updatedErrors = { ...prev };
            delete updatedErrors[name];

            if (name === 'password') {
                delete updatedErrors.passwordConfirmation;
            }

            return updatedErrors;
        });

        setServerError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (isSubmitting) {
            return;
        }

        setServerError('');

        const validationErrors = validateRegistrationForm(
            login,
            email,
            password,
            passwordConfirmation
        );

        setErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) {
            return;
        }

        setIsSubmitting(true);

        try {
            const country = await detectCountryByIP();

            const result = await registerUser({
                login,
                email,
                password,
                password_confirmation: passwordConfirmation,
                country
            });

            if (result.userId) {
                navigate('/confirm-email', { state: { email } });
            } else {
                setServerError(result.message || 'Registration failed');
            }
        } catch (error) {
            const message = error.response?.data?.message || 'Server error';

            if (message.toLowerCase().includes('login')) {
                setErrors(prev => ({
                    ...prev,
                    login: message
                }));
            } else if (message.toLowerCase().includes('email')) {
                setErrors(prev => ({
                    ...prev,
                    email: message
                }));
            } else if (message.toLowerCase().includes('password')) {
                setErrors(prev => ({
                    ...prev,
                    password: message
                }));
            } else {
                setServerError(message);
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="register-page">
            <div className="register-image-container">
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

            <div className="register-form-container">
                <div className="register-form-content">
                    <h1>Create account</h1>

                    <form onSubmit={handleSubmit} noValidate>
                        <div className="register-input-group">
                            <label htmlFor="login">Login:</label>
                            <input
                                type="text"
                                id="login"
                                placeholder="enter login..."
                                maxLength={30}
                                value={login}
                                disabled={isSubmitting}
                                className={errors.login ? 'input-error' : ''}
                                onChange={(e) => handleChange('login', e.target.value)}
                            />
                            <span className="field-error">
                                {errors.login || ''}
                            </span>
                        </div>

                        <div className="register-input-group">
                            <label htmlFor="email">Email:</label>
                            <input
                                type="email"
                                id="email"
                                placeholder="enter email address..."
                                value={email}
                                disabled={isSubmitting}
                                className={errors.email ? 'input-error' : ''}
                                onChange={(e) => handleChange('email', e.target.value)}
                            />
                            <span className="field-error">
                                {errors.email || ''}
                            </span>
                        </div>

                        <div className="register-input-group">
                            <label htmlFor="password">Password:</label>
                            <div className="password-input-wrapper">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    id="password"
                                    placeholder="enter password..."
                                    maxLength={50}
                                    value={password}
                                    disabled={isSubmitting}
                                    className={errors.password ? 'input-error' : ''}
                                    onChange={(e) => handleChange('password', e.target.value)}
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

                        <div className="register-input-group">
                            <label htmlFor="passwordConfirmation">
                                Confirm password:
                            </label>
                            <div className="password-input-wrapper">
                                <input
                                    type={showPasswordConfirmation ? 'text' : 'password'}
                                    id="passwordConfirmation"
                                    placeholder="confirm password..."
                                    maxLength={50}
                                    value={passwordConfirmation}
                                    disabled={isSubmitting}
                                    className={errors.passwordConfirmation ? 'input-error' : ''}
                                    onChange={(e) => handleChange('passwordConfirmation', e.target.value)}
                                />

                                {passwordConfirmation.length > 0 && (
                                    <button
                                        type="button"
                                        className="password-toggle"
                                        disabled={isSubmitting}
                                        onClick={() => setShowPasswordConfirmation(prev => !prev)}
                                        aria-label={showPasswordConfirmation ? 'Hide password' : 'Show password'}
                                    >
                                        <img
                                            src={showPasswordConfirmation ? eyeClosedIcon : eyeIcon}
                                            alt=""
                                        />
                                    </button>
                                )}
                            </div>
                            <span className="field-error">
                                {errors.passwordConfirmation || ''}
                            </span>
                        </div>

                        <button
                            type="submit"
                            className="register-submit"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Registering...' : 'Register'}
                        </button>

                        <p className="register-server-error">
                            {serverError || '\u00A0'}
                        </p>
                    </form>

                    <div className="register-login-link">
                        <span>Already have an account?</span>
                        <Link to="/login">Sign in</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default RegisterPage;