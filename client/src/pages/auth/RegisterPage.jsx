import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../../services/authService.js';
import { detectCountryByIP } from '../../utils/countries.js';

import authImage from '../../assets/authpic.png';
import authSmallImage from '../../assets/authpic2.png';
import eyeIcon from '../../assets/eyeopened.png';
import eyeClosedIcon from '../../assets/eyeclosed.png';

import '../../styles/auth.css';

function RegisterPage() {
    const [login, setLogin] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState('');
    const navigate = useNavigate();

    const validateField = (name, value, currentPassword = password) => {
        if (!value.trim()) {
            return 'This field is required';
        }
        switch (name) {
            case 'login':
                if (!/^[a-zA-Z0-9]{3,30}$/.test(value)) {
                    return 'Login must be 3-30 alphanumeric characters';
                }
                break;
            case 'email':
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                    return 'Invalid email format';
                }
                break;
            case 'password':
                if (value.length < 8) {
                    return 'Password must be at least 8 characters long';
                }
                if (!/[A-Z]/.test(value)) {
                    return 'Password must contain an uppercase letter';
                }
                if (!/[0-9]/.test(value)) {
                    return 'Password must contain at least one digit';
                }
                break;
            case 'passwordConfirmation':
                if (value !== currentPassword) {
                    return 'Passwords do not match';
                }
                break;
            default:
                break;
        }
        return '';
    };

    const handleChange = (name, value) => {
        const setters = {
            login: setLogin,
            email: setEmail,
            password: setPassword,
            passwordConfirmation: setPasswordConfirmation
        };
        setters[name](value);
        setErrors(prev => ({
            ...prev,
            [name]: ''
        }));
        setServerError('');
        if (name === 'password') {
            setErrors(prev => ({
                ...prev,
                password: '',
                passwordConfirmation: ''
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setServerError('');
        const formData = {
            login,
            email,
            password,
            passwordConfirmation
        };
        const newErrors = {};
        Object.entries(formData).forEach(([name, value]) => {
            const error = validateField(name, value);
            if (error) {
                newErrors[name] = error;
            }
        });
        setErrors(newErrors);
        if (Object.keys(newErrors).length > 0) {
            return;
        }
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
                                    className={errors.password ? 'input-error' : ''}
                                    onChange={(e) => handleChange('password', e.target.value)}
                                />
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
                                    className={errors.passwordConfirmation ? 'input-error' : ''}
                                    onChange={(e) => handleChange('passwordConfirmation', e.target.value)}
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPasswordConfirmation(prev => !prev)}
                                    aria-label={showPasswordConfirmation ? 'Hide password' : 'Show password'}
                                >
                                    <img
                                        src={showPasswordConfirmation ? eyeClosedIcon : eyeIcon}
                                        alt=""
                                    />
                                </button>
                            </div>
                            <span className="field-error">
                                {errors.passwordConfirmation || ''}
                            </span>
                        </div>
                        <p className="register-server-error">
                            {serverError || '\u00A0'}
                        </p>
                        <button type="submit" className="register-submit">
                            Register
                        </button>
                    </form>
                    <div className="register-login-link">
                        <span>already have an account?</span>
                        <Link to="/login">Sign in</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default RegisterPage;