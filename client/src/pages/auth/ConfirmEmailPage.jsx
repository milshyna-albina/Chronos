import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { confirmEmail, resendCode } from '../../services/authService.js';
import authImage from '../../assets/authpic.png';
import authSmallImage from '../../assets/authpic2.png';
import '../../styles/auth/auth.css';

function ConfirmEmailPage() {
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [resendCooldown, setResendCooldown] = useState(0);
    const [isResending, setIsResending] = useState(false);
    const inputsRef = useRef([]);
    const navigate = useNavigate();
    const location = useLocation();
    const email = location.state?.email;

    useEffect(() => {
        if (resendCooldown <= 0) {
            return;
        }

        const timer = setInterval(() => {
            setResendCooldown(prev => Math.max(prev - 1, 0));
        }, 1000);

        return () => clearInterval(timer);
    }, [resendCooldown]);

    const handleCodeChange = (index, value) => {
        const digit = value.replace(/\D/g, '').slice(-1);
        setError('');
        setMessage('');
        const newCode = code.split('');
        newCode[index] = digit;
        const updatedCode = Array.from({ length: 6 }, (_, i) => newCode[i] || '').join('');
        setCode(updatedCode);
        if (digit && index < 5) {
            inputsRef.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !code[index] && index > 0) {
            inputsRef.current[index - 1]?.focus();
        }
        if (e.key === 'ArrowLeft' && index > 0) {
            inputsRef.current[index - 1]?.focus();
        }
        if (e.key === 'ArrowRight' && index < 5) {
            inputsRef.current[index + 1]?.focus();
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();
        const pastedCode = e.clipboardData
            .getData('text')
            .replace(/\D/g, '')
            .slice(0, 6);
        setCode(pastedCode);
        setError('');
        setMessage('');
        const nextIndex = Math.min(pastedCode.length, 5);
        inputsRef.current[nextIndex]?.focus();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        if (code.length !== 6) {
            setError('Please enter the complete confirmation code.');
            return;
        }
        try {
            const result = await confirmEmail(code);
            if (result.message) {
                navigate('/login');
            } else {
                setError('Invalid confirmation code.');
            }
        } catch (error) {
            setError(error.response?.data?.message || 'Invalid confirmation code.');
        }
    };

    const handleResend = async () => {
        if (resendCooldown > 0 || isResending) {
            return;
        }

        setError('');
        setMessage('');

        if (!email) {
            setError('Email not found.');
            return;
        }

        setIsResending(true);

        try {
            const result = await resendCode(email);

            setMessage(result.message || 'A new confirmation code has been sent.');
            setResendCooldown(60);
        } catch (error) {
            const serverMessage = error.response?.data?.message || '';
            const waitSecondsMatch = serverMessage.match(/Please wait (\d+) seconds/i);

            if (error.response?.status === 429 && waitSecondsMatch) {
                setResendCooldown(Number(waitSecondsMatch[1]) || 60);
            } else if (error.response?.status === 429) {
                setError(serverMessage || 'Too many requests. Please try again later.');
                setResendCooldown(60);
            } else {
                setError(serverMessage || 'Server error');
            }
        } finally {
            setIsResending(false);
        }
    };

    return (
        <div className="confirm-email-page">
            <div className="confirm-email-image-container">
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
            <div className="confirm-email-form-container">
                <div className="confirm-email-form-content">
                    <h1>Verify your email</h1>
                    <p className="confirm-email-description">
                        Enter the 6-digit code sent to your email address.
                    </p>
                    <form onSubmit={handleSubmit}>
                        <div className="confirm-email-code-inputs">
                            {Array.from({ length: 6 }).map((_, index) => (
                                <input
                                    key={index}
                                    ref={(el) => (inputsRef.current[index] = el)}
                                    type="text"
                                    inputMode="numeric"
                                    maxLength="1"
                                    value={code[index] || ''}
                                    className={error ? 'input-error' : ''}
                                    onChange={(e) => handleCodeChange(index, e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(index, e)}
                                    onPaste={index === 0 ? handlePaste : undefined}
                                    aria-label={`Confirmation code digit ${index + 1}`}
                                />
                            ))}
                        </div>
                        <p className={`confirm-email-error ${error ? 'visible' : ''}`}>
                            {error}
                        </p>
                        <button
                            type="submit"
                            className="confirm-email-submit"
                        >
                            Confirm
                        </button>
                        <p className="confirm-email-success">
                            {message}
                        </p>
                    </form>
                    <div className="confirm-email-resend">
                        <span>Didn't receive the code?</span>
                        <button
                            type="button"
                            onClick={handleResend}
                            disabled={resendCooldown > 0 || isResending}
                        >
                            {resendCooldown > 0
                                ? `Resend code (${resendCooldown}s)`
                                : 'Resend code'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ConfirmEmailPage;