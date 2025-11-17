export const complexValidator = {
  validateEmail: (email) => {
    if (!email) return { isValid: false, error: 'Email is required' };
    if (!/\S+@\S+\.\S+/.test(email)) {
      return { isValid: false, error: 'Invalid email format' };
    }
    return { isValid: true, error: null };
  },

  validatePassword: (password) => {
    const errors = [];
    
    if (!password) {
      return { isValid: false, errors: ['Password is required'] };
    }

    if (password.length < 8) errors.push('At least 8 characters');
    if (!/[A-Z]/.test(password)) errors.push('At least one uppercase letter');
    if (!/[a-z]/.test(password)) errors.push('At least one lowercase letter');
    if (!/\d/.test(password)) errors.push('At least one number');
    if (!/[!@#$%^&*]/.test(password)) errors.push('At least one special character');

    return {
      isValid: errors.length === 0,
      errors: errors.length > 0 ? errors : null,
      strength: errors.length === 0 ? 'strong' : errors.length <= 2 ? 'medium' : 'weak'
    };
  },

  validateForm: (formData) => {
    const emailValidation = complexValidator.validateEmail(formData.email);
    const passwordValidation = complexValidator.validatePassword(formData.password);
    
    const isValid = emailValidation.isValid && passwordValidation.isValid;
    const errors = {};

    if (!emailValidation.isValid) errors.email = emailValidation.error;
    if (!passwordValidation.isValid) errors.password = passwordValidation.errors;

    return {
      isValid,
      errors: Object.keys(errors).length > 0 ? errors : null,
      strength: passwordValidation.strength,
      details: {
        email: emailValidation,
        password: passwordValidation
      }
    };
  }
};