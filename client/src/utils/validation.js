const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

export const isValidHexColor = (color) => HEX_COLOR_REGEX.test(color);

export const validatePassword = (password, passwordConfirmation) => {
    if (password.length < 8 || password.length > 50) {
        return 'Password must be between 8 and 50 characters';
    }
    if (!/[A-Z]/.test(password)) {
        return 'Password must contain at least one uppercase letter';
    }
    if (!/\d/.test(password)) {
        return 'Password must contain at least one number';
    }
    if (password !== passwordConfirmation) {
        return 'Passwords do not match';
    }

    return null;
};

export const validateRegistrationForm = (login, email, password, passwordConfirmation) => {
    if (login.length < 3 || login.length > 30) {
        return 'Login must be between 3 and 30 characters';
    }
    if (!/^[a-zA-Z0-9_]+$/.test(login)) {
        return 'Login must contain only English letters, numbers and underscores';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return 'Invalid email format';
    }

    return validatePassword(password, passwordConfirmation);
};

export const validateCalendarForm = (name, description, color) => {
    const errors = {
        name: '',
        description: '',
        color: '',
        general: ''
    };

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName) {
        errors.name = 'Calendar name is required.';
    } else if (trimmedName.length > 50) {
        errors.name = 'Calendar name must be 1–50 characters long.';
    }

    if (trimmedDescription.length > 500) {
        errors.description = 'Description must be at most 500 characters.';
    }

    if (!isValidHexColor(color)) {
        errors.color = 'Invalid color format.';
    }

    const isValid = !errors.name && !errors.description && !errors.color;
    return { errors, isValid };
};