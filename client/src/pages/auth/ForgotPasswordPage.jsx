import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword } from '../../services/authService.js';
import authImage from '../../assets/authpic.png';
import authSmallImage from '../../assets/authpic2.png';
import '../../styles/auth/auth.css';

function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [cooldown, setCooldown] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (cooldown <= 0) return;

        const timer = setTimeout(() => {
            setCooldown(prev => prev - 1);
        }, 1000);

        return () => clearTimeout(timer);
    }, [cooldown]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (cooldown > 0 || isSubmitting) return;
        setError('');
        setMessage('');
        if (!email.trim()) {
            setError('This field is required');
            return;
        }
        setIsSubmitting(true);
        try {
            const result = await forgotPassword(email);
            if (result.message) {
                setMessage('Check your email for the password reset link.');
                setCooldown(result.retryAfter || 60);
            } else {
                setError('Failed to request password reset.');
            }
        } catch (error) {
            const retryAfter = error.response?.data?.retryAfter;
            if (error.response?.status === 429 && retryAfter) {
                setCooldown(retryAfter);
                return;
            }
            setError(error.response?.data?.message || 'Server error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEmailChange = (value) => {
        setEmail(value);
        setError('');
        setMessage('');
    };

    return (
        <div className="forgot-password-page">
            <div className="forgot-password-image-container">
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
            <div className="forgot-password-form-container">
                <div className="forgot-password-form-content">
                    <h1>Reset password</h1>
                    <form onSubmit={handleSubmit} noValidate>
                        <div className="forgot-password-input-group">
                            <label htmlFor="forgotEmail">Email:</label>
                            <input
                                type="email"
                                id="forgotEmail"
                                placeholder="enter email address..."
                                value={email}
                                className={error ? 'input-error' : ''}
                                onChange={(e) =>
                                    handleEmailChange(e.target.value)
                                }
                            />
                            <span className={error ? 'field-error' : 'forgot-password-success'}>
                                {error || message || '\u00A0'}
                            </span>
                        </div>
                        <div className="forgot-password-buttons">
                            <Link
                                to="/login"
                                className="forgot-back-button"
                            >
                                Back to login
                            </Link>
                            <button type="submit" className="forgot-submit" disabled={cooldown > 0 || isSubmitting}>
                                {cooldown > 0 ? `Reset (${cooldown}s)` : 'Reset'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default ForgotPasswordPage;