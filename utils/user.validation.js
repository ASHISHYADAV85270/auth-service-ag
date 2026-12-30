export const validateUser = ({
    name,
    email,
    gender,
    phone,
    status
}) => {

    // Name validation
    if (!name || typeof name !== 'string' || !name.trim()) {
        return 'Name is required and must be a valid string';
    }

    if (name.trim().length > 100) {
        return 'Name cannot exceed 100 characters';
    }

    // Email validation
    if (!email || typeof email !== 'string') {
        return 'Email is required and must be a valid string';
    }

    const normalizedEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
        normalizedEmail.length > 255 ||
        !emailRegex.test(normalizedEmail)
    ) {
        return 'Please provide a valid email address';
    }

    // Phone validation
    if (phone !== undefined && phone !== null && phone !== '') {
        if (
            typeof phone !== 'string' ||
            !/^[0-9]{10}$/.test(phone)
        ) {
            return 'Phone number must contain exactly 10 digits';
        }
    }

    // Gender validation
    if (gender !== undefined && gender !== null && gender !== '') {
        if (
            typeof gender !== 'string' ||
            gender.trim().length > 50
        ) {
            return 'Gender must not exceed 50 characters';
        }
    }

    // Status validation
    if (
        status !== undefined &&
        !['active', 'deactive'].includes(status)
    ) {
        return 'Invalid status. Allowed values: active, deactive';
    }

    return null;
};