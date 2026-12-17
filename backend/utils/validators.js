export const VALID_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
export const VALID_ROLES = ['DONOR', 'REQUESTER', 'ADMIN'];

/**
 * Basic email format validator
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return typeof email === 'string' && emailRegex.test(email.trim());
};

/**
 * Password strength validator (minimum 6 chars)
 */
export const isValidPassword = (password) => {
  return typeof password === 'string' && password.trim().length >= 6;
};

/**
 * Validate Blood Group
 */
export const isValidBloodGroup = (bg) => {
  return VALID_BLOOD_GROUPS.includes(bg?.trim().toUpperCase());
};

/**
 * Validate Registration Payload
 */
export const validateRegistrationInput = (data) => {
  const errors = [];
  const { name, email, password, phone, role, bloodGroup, city } = data;

  if (!name || name.trim().length < 2) {
    errors.push('Full name must be at least 2 characters.');
  }

  if (!isValidEmail(email)) {
    errors.push('A valid email address is required.');
  }

  if (!isValidPassword(password)) {
    errors.push('Password must be at least 6 characters long.');
  }

  if (!phone || phone.trim().length < 7) {
    errors.push('A valid phone number is required.');
  }

  const normalizedRole = role ? role.toUpperCase() : 'REQUESTER';
  if (!VALID_ROLES.includes(normalizedRole)) {
    errors.push(`Invalid role. Must be one of: ${VALID_ROLES.join(', ')}.`);
  }

  // If registering as donor, blood group and city are mandatory
  if (normalizedRole === 'DONOR') {
    if (!bloodGroup || !isValidBloodGroup(bloodGroup)) {
      errors.push(`Blood group is required for donors. Allowed: ${VALID_BLOOD_GROUPS.join(', ')}.`);
    }
    if (!city || city.trim().length < 2) {
      errors.push('City is required for donor location matching.');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

