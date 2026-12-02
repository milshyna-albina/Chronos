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
    const errors = {};

    if (!login.trim()) {
        errors.login = 'This field is required';
    } else if (login.length < 3 || login.length > 30) {
        errors.login = 'Login must be between 3 and 30 characters';
    } else if (!/^[a-zA-Z0-9_]+$/.test(login)) {
        errors.login = 'Login must contain only English letters, numbers and underscores';
    }

    if (!email.trim()) {
        errors.email = 'This field is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.email = 'Invalid email format';
    }

    if (!password) {
        errors.password = 'This field is required';
    }

    if (!passwordConfirmation) {
        errors.passwordConfirmation = 'This field is required';
    }

    if (password && passwordConfirmation) {
        const passwordError = validatePassword(password, passwordConfirmation);

        if (passwordError === 'Passwords do not match') {
            errors.passwordConfirmation = passwordError;
        } else if (passwordError) {
            errors.password = passwordError;
        }
    }

    return errors;
};

export const validateLoginForm = (identifier, password) => {
    const errors = {};

    if (!identifier.trim()) {
        errors.identifier = 'This field is required';
    }

    if (!password.trim()) {
        errors.password = 'This field is required';
    }

    return errors;
};

const validateName = (name, fieldName) => {
    const trimmedName = name.trim();

    if (!trimmedName) {
        return `${fieldName} is required.`;
    }

    if (trimmedName.length > 50) {
        return 'Name must be 1–50 characters long.';
    }

    return '';
};

export const validateCalendarForm = (name, description, color) => {
    const errors = {
        name: validateName(name, 'Calendar name'),
        description: '',
        color: '',
        general: ''
    };

    if (description.trim().length > 500) {
        errors.description = 'Description must be at most 500 characters.';
    }

    if (!isValidHexColor(color)) {
        errors.color = 'Invalid color format.';
    }

    const isValid = !errors.name && !errors.description && !errors.color;
    return { errors, isValid };
};

export const validateTagForm = (name, color) => {
    const errors = {
        name: validateName(name, 'Category name'),
        color: '',
        general: ''
    };

    if (!isValidHexColor(color)) {
        errors.color = 'Invalid color format.';
    }

    const isValid = !errors.name && !errors.color;
    return { errors, isValid };
};

export const getEmailError = (value) => {
    if (!value) return '';
    if (!/^[a-zA-Z0-9@._+-]*$/.test(value)) {
        return 'Invalid email format.';
    }
    return '';
};
